import { z } from './zod.ts';
import type { Language } from './languages.ts';
import { LANGUAGES } from './languages.ts';
import type { UserRole } from './users.ts';
import { displayNameSchema } from './users.ts';

export const PASSWORD_MIN = 10;
/** Bounds the work Argon2 can be asked to do by a single request. */
export const PASSWORD_MAX = 128;

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Enter your email address.')
  .max(254, 'This email address is too long.')
  .pipe(z.email('Enter a valid email address, like name@example.com.'));

const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
  .max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters.`);

export const registerSchema = z.object({
  displayName: displayNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  /** For emails. The site sends the language the person reads it in. */
  language: z.enum(LANGUAGES).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.').max(PASSWORD_MAX, 'Password is too long.'),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(200),
  password: newPasswordSchema,
});

const currentPasswordSchema = z
  .string()
  .min(1, 'Enter your current password.')
  .max(PASSWORD_MAX, 'Password is too long.');

export const changePasswordSchema = z.object({
  currentPassword: currentPasswordSchema,
  password: newPasswordSchema,
});

export const deleteAccountSchema = z.object({ currentPassword: currentPasswordSchema });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  /** Of emails. The site itself follows the choice made in the browser. */
  language: Language;
  displayName: string;
  bio: string;
  headline: string;
  teacherBio: string;
  /** The community page. */
  isPublic: boolean;
  about: string;
  createdAt: string;
}

/** `user` is null for guests, so checking the session is never an error. */
export interface SessionResponse {
  user: SessionUser | null;
}
