import type { SessionUser } from '@wta/shared';
import type { User, UserProfile } from '../../generated/prisma/client.ts';

/** Picks public fields by name, so the password hash cannot slip out with the row. */
export const toSessionUser = (user: User & { profile: UserProfile | null }): SessionUser => ({
  id: user.id,
  email: user.email,
  role: user.role,
  language: user.language,
  displayName: user.profile?.displayName ?? '',
  bio: user.profile?.bio ?? '',
  headline: user.profile?.headline ?? '',
  teacherBio: user.profile?.teacherBio ?? '',
  isPublic: user.profile?.isPublic ?? false,
  about: user.profile?.about ?? '',
  createdAt: user.createdAt.toISOString(),
});
