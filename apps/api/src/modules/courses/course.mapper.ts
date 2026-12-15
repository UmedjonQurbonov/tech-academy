import type { CourseCard } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import { toDay } from '../../lib/day.ts';
import { isAccepting } from '../cohorts/cohort.mapper.ts';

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
  cohorts: {
    where: { status: 'OPEN' },
    select: { status: true, startsOn: true, weeks: true, language: true },
    orderBy: [{ startsOn: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.CourseSelect;

type CourseCardRow = Prisma.CourseGetPayload<{ select: typeof courseCardSelect }>;

export function toCourseCard({ teacher, cohorts, ...course }: CourseCardRow): CourseCard {
  const next = cohorts.find(isAccepting);
  return {
    ...course,
    teacherName: teacher.profile?.displayName ?? '',
    nextCohort: next
      ? { startsOn: toDay(next.startsOn), weeks: next.weeks, language: next.language }
      : null,
  };
}

/** Modules and lessons in teaching order. The id breaks ties between equal positions. */
export const outlineSelect = {
  select: {
    id: true,
    title: true,
    lessons: {
      select: { id: true, title: true, durationMinutes: true, isAssignment: true },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    },
  },
  orderBy: [{ position: 'asc' }, { id: 'asc' }],
} satisfies Prisma.Course$modulesArgs;
