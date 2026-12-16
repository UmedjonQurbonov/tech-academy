import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  SessionUser,
} from '@wta/shared';
import { Prisma } from '../../generated/prisma/client.ts';
import { AppError, conflict, invalid } from '../../lib/errors.ts';
import type { SendLater } from '../../lib/mail-sender.ts';
import type { Mailer } from '../../lib/mailer.ts';
import { createToken, hashToken } from '../../lib/tokens.ts';
import { toSessionUser } from '../users/user.mapper.ts';
import type { AuthRepository } from './auth.repository.ts';
import { hashPassword, verifyPassword } from './password.ts';

const RESET_TTL_MINUTES = 30;
const DAY_MS = 86_400_000;

export interface NewSession {
  user: SessionUser;
  token: string;
  expiresAt: Date;
}

interface AuthServiceDeps {
  repository: AuthRepository;
  mailer: Mailer;
  sendLater: SendLater;
  webOrigin: string;
  sessionTtlDays: number;
}

export function createAuthService({
  repository,
  mailer,
  sendLater,
  webOrigin,
  sessionTtlDays,
}: AuthServiceDeps) {
  async function startSession(user: SessionUser): Promise<NewSession> {
    const token = createToken();
    const expiresAt = new Date(Date.now() + sessionTtlDays * DAY_MS);
    await repository.createSession({ tokenHash: hashToken(token), userId: user.id, expiresAt });
    return { user, token, expiresAt };
  }

  /** Asked again before anything that a borrowed, unlocked device should not be able to do. */
  async function requirePassword(userId: string, password: string) {
    if (!(await verifyPassword(await repository.findPasswordHash(userId), password))) {
      throw invalid('currentPassword', 'This is not your current password.');
    }
  }

  return {
    async register(input: RegisterInput): Promise<NewSession> {
      const passwordHash = await hashPassword(input.password);
      const user = await repository.createUser(input, passwordHash).catch((error: unknown) => {
        // The unique index decides, so two simultaneous registrations cannot both succeed.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const message = 'An account with this email already exists. Sign in instead.';
          throw new AppError(409, 'EMAIL_TAKEN', message, { email: message });
        }
        throw error;
      });
      return startSession(toSessionUser(user));
    },

    async login({ email, password }: LoginInput): Promise<NewSession> {
      const user = await repository.findUserByEmail(email);
      const valid = await verifyPassword(user?.passwordHash, password);
      if (!user || !valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'The email or password is incorrect.');
      }
      if (user.status !== 'ACTIVE') {
        throw new AppError(403, 'ACCOUNT_SUSPENDED', 'This account is suspended.');
      }
      await repository.deleteExpired(new Date());
      return startSession(toSessionUser(user));
    },

    async logout(token: string): Promise<void> {
      await repository.deleteSession(hashToken(token));
    },

    async getSessionUser(token: string): Promise<SessionUser | undefined> {
      const session = await repository.findActiveSession(hashToken(token), new Date());
      return session ? toSessionUser(session.user) : undefined;
    },

    async changePassword(
      user: SessionUser,
      token: string,
      { currentPassword, password }: ChangePasswordInput,
    ): Promise<void> {
      await requirePassword(user.id, currentPassword);
      await repository.changePassword(user.id, await hashPassword(password), hashToken(token));
      sendLater({ userId: user.id }, () => [
        {
          to: user.email,
          subject: 'Your Women in Tech Academy password was changed',
          text: [
            'The password of your account was changed, and other devices were signed out.',
            `If this was not you, choose a new password at once:\n${webOrigin}/forgot-password`,
          ].join('\n\n'),
        },
      ]);
    },

    async deleteAccount(user: SessionUser, currentPassword: string): Promise<void> {
      await requirePassword(user.id, currentPassword);
      const result = await repository.deleteUser(user.id);
      if (result === 'LAST_ADMIN') {
        throw conflict('You are the only administrator. Give somebody else this role first.');
      }
      if (result === 'TEACHES') {
        throw conflict(
          'Courses are still in your name. Delete your drafts and ask an administrator to hand over the other courses.',
        );
      }
      // Without the id: the log must not keep what was just deleted.
      sendLater({ about: 'deleted account' }, () => [
        {
          to: user.email,
          subject: 'Your Women in Tech Academy account is deleted',
          text: 'Your account and everything that belonged to it are deleted, as you asked. We will not write to you again.',
        },
      ]);
    },

    async sendPasswordReset(email: string): Promise<void> {
      const user = await repository.findUserByEmail(email);
      if (!user || user.status !== 'ACTIVE') return;
      const token = createToken();
      const expiresAt = new Date(Date.now() + RESET_TTL_MINUTES * 60_000);
      await repository.replaceResetToken({
        tokenHash: hashToken(token),
        userId: user.id,
        expiresAt,
      });
      await mailer.send({
        to: user.email,
        subject: 'Reset your Women in Tech Academy password',
        text: [
          'Someone asked to reset the password for this account.',
          // The token is in the fragment, which browsers never send to servers or in Referer.
          `To choose a new password, open this link:\n${webOrigin}/reset-password#token=${token}`,
          `The link works once and expires in ${RESET_TTL_MINUTES} minutes.`,
          'If this was not you, ignore this email. Your password stays the same.',
        ].join('\n\n'),
      });
    },

    async resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
      const passwordHash = await hashPassword(password);
      const done = await repository.resetPassword(hashToken(token), passwordHash, new Date());
      if (!done) {
        throw new AppError(
          400,
          'INVALID_RESET_TOKEN',
          'This reset link has expired or was already used. Request a new one.',
        );
      }
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
