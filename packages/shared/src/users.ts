import { z } from 'zod';

/** A guest is a visitor without a session, so it is not a stored role. */
export const USER_ROLES = ['STUDENT', 'TEACHER', 'MODERATOR', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['ACTIVE', 'SUSPENDED'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const BIO_MAX = 500;

export const displayNameSchema = z
  .string()
  .trim()
  .min(2, 'Use at least 2 characters.')
  .max(60, 'Use at most 60 characters.')
  .regex(/^[^\p{Cc}<>]*$/u, 'Remove the characters < and >.');

export const updateProfileSchema = z.object({
  displayName: displayNameSchema,
  bio: z.string().trim().max(BIO_MAX, `Use at most ${BIO_MAX} characters.`),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface AdminUserListItem {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}
