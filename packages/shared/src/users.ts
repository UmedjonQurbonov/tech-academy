import { z } from './zod.ts';
import { paginationSchema, searchSchema } from './api.ts';
import { LANGUAGES } from './languages.ts';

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

/** What visitors read about a teacher. The bio above stays private. */
export const teacherProfileSchema = z.object({
  headline: z.string().trim().max(120, 'Use at most 120 characters.'),
  teacherBio: z.string().trim().max(BIO_MAX, `Use at most ${BIO_MAX} characters.`),
});
export type TeacherProfileInput = z.infer<typeof teacherProfileSchema>;

export interface AdminUserListItem {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export const userListQuerySchema = paginationSchema.extend({
  search: searchSchema,
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
});
export type UserListQuery = z.infer<typeof userListQuerySchema>;

export const updateUserAccessSchema = z.object({
  role: z.enum(USER_ROLES),
  status: z.enum(USER_STATUSES),
});
export type UpdateUserAccessInput = z.infer<typeof updateUserAccessSchema>;

export const languageSchema = z.object({ language: z.enum(LANGUAGES) });
export type LanguageInput = z.infer<typeof languageSchema>;
