import type { RegisterInput } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';

const withProfile = { profile: true } as const;

export const createAuthRepository = (db: Db) => ({
  createUser: ({ email, displayName }: RegisterInput, passwordHash: string) =>
    db.user.create({
      data: { email, passwordHash, profile: { create: { displayName } } },
      include: withProfile,
    }),

  findUserByEmail: (email: string) =>
    db.user.findUnique({ where: { email }, include: withProfile }),

  createSession: (data: { tokenHash: string; userId: string; expiresAt: Date }) =>
    db.session.create({ data }),

  findActiveSession: (tokenHash: string, now: Date) =>
    db.session.findFirst({
      where: { tokenHash, expiresAt: { gt: now }, user: { status: 'ACTIVE' } },
      include: { user: { include: withProfile } },
    }),

  deleteSession: (tokenHash: string) => db.session.deleteMany({ where: { tokenHash } }),

  deleteExpired: (now: Date) =>
    db.$transaction([
      db.session.deleteMany({ where: { expiresAt: { lte: now } } }),
      db.passwordResetToken.deleteMany({ where: { expiresAt: { lte: now } } }),
    ]),

  /** Issuing a new link invalidates the earlier ones. */
  replaceResetToken: (data: { tokenHash: string; userId: string; expiresAt: Date }) =>
    db.$transaction([
      db.passwordResetToken.deleteMany({ where: { userId: data.userId } }),
      db.passwordResetToken.create({ data }),
    ]),

  /**
   * Spends the token, sets the password and signs out every device, or does nothing.
   * Concurrent requests with the same link race to delete one row, so only one can win.
   */
  resetPassword: (tokenHash: string, passwordHash: string, now: Date) =>
    db.$transaction(async (tx) => {
      const token = await tx.passwordResetToken.findUnique({ where: { tokenHash } });
      if (!token || token.expiresAt <= now) return false;
      const { count } = await tx.passwordResetToken.deleteMany({ where: { tokenHash } });
      if (count === 0) return false;
      await tx.user.update({ where: { id: token.userId }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: token.userId } });
      return true;
    }),
});

export type AuthRepository = ReturnType<typeof createAuthRepository>;
