import type { SessionUser } from '@wta/shared';

/** Administrators manage every course, teachers only their own. */
export const canManage = (user: SessionUser, course: { teacherId: string }) =>
  user.role === 'ADMIN' || (user.role === 'TEACHER' && course.teacherId === user.id);

/** The same rule for lists: the teacher whose courses to show, or undefined for everyone's. */
export const managedTeacherId = (user: SessionUser) =>
  user.role === 'ADMIN' ? undefined : user.id;
