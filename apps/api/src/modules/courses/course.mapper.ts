import type { CourseCard } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';

export const courseCardSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  level: true,
  format: true,
  isDemo: true,
  lessonCount: true,
  durationMinutes: true,
  careerPath: { select: { slug: true, title: true } },
  teacher: { select: { profile: { select: { displayName: true } } } },
} satisfies Prisma.CourseSelect;

type CourseCardRow = Prisma.CourseGetPayload<{ select: typeof courseCardSelect }>;

export const toCourseCard = ({ teacher, ...course }: CourseCardRow): CourseCard => ({
  ...course,
  teacherName: teacher.profile?.displayName ?? '',
});

/** Modules and lessons in teaching order. The id breaks ties between equal positions. */
export const outlineSelect = {
  select: {
    id: true,
    title: true,
    lessons: {
      select: { id: true, title: true, durationMinutes: true },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    },
  },
  orderBy: [{ position: 'asc' }, { id: 'asc' }],
} satisfies Prisma.Course$modulesArgs;
