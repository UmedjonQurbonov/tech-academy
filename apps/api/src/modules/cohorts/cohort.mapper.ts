import type { CohortCard, MyCohort } from '@wta/shared';
import { endOfWeek } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import { toDay, today } from '../../lib/day.ts';

const courseSelect = { select: { id: true, slug: true, title: true, isDemo: true } } as const;

const factsSelect = {
  id: true,
  startsOn: true,
  weeks: true,
  weeklyHours: true,
  language: true,
  schedule: true,
} satisfies Prisma.CohortSelect;

export const cohortCardSelect = {
  ...factsSelect,
  capacity: true,
  _count: { select: { applications: { where: { status: 'APPROVED' } } } },
} satisfies Prisma.CohortSelect;

export const myCohortSelect = {
  status: true,
  message: true,
  createdAt: true,
  cohort: { select: { ...factsSelect, status: true, meetingUrl: true, course: courseSelect } },
} satisfies Prisma.CohortApplicationSelect;

export const managedCohortSelect = {
  ...factsSelect,
  status: true,
  meetingUrl: true,
  capacity: true,
  course: { select: { ...courseSelect.select, status: true, teacherId: true } },
  applications: { select: { status: true } },
} satisfies Prisma.CohortSelect;

/** The first and the last day, as calendar days. */
export const toDays = ({ startsOn, weeks }: { startsOn: Date; weeks: number }) => ({
  startsOn: toDay(startsOn),
  endsOn: endOfWeek(toDay(startsOn), weeks),
});

/** The first day is the last one to apply. The course must be published too. */
export const isAccepting = (cohort: { status: string; startsOn: Date }) =>
  cohort.status === 'OPEN' && cohort.startsOn >= today();

export const isOver = (cohort: { startsOn: Date; weeks: number }) =>
  toDays(cohort).endsOn < toDay(today());

export const toCohortCard = ({
  _count,
  capacity,
  ...cohort
}: Prisma.CohortGetPayload<{ select: typeof cohortCardSelect }>): CohortCard => ({
  ...cohort,
  ...toDays(cohort),
  seatsLeft: capacity === null ? null : Math.max(0, capacity - _count.applications),
});

export function toMyCohort({
  status,
  message,
  createdAt,
  cohort: { status: cohortStatus, meetingUrl, ...cohort },
}: Prisma.CohortApplicationGetPayload<{ select: typeof myCohortSelect }>): MyCohort {
  const cancelled = cohortStatus === 'CANCELLED';
  return {
    ...cohort,
    ...toDays(cohort),
    status,
    message,
    cancelled,
    appliedAt: createdAt.toISOString(),
    meetingUrl: status === 'APPROVED' && !cancelled ? meetingUrl : '',
  };
}
