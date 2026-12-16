import { z } from './zod.ts';
import { httpsUrlSchema, paginationSchema } from './api.ts';

export const COHORT_LANGUAGES = ['ENGLISH', 'RUSSIAN', 'TAJIK'] as const;
export type CohortLanguage = (typeof COHORT_LANGUAGES)[number];

export const COHORT_STATUSES = ['CLOSED', 'OPEN', 'CANCELLED'] as const;
export type CohortStatus = (typeof COHORT_STATUSES)[number];

export const COHORT_APPLICATION_STATUSES = ['PENDING', 'APPROVED', 'DECLINED'] as const;
export type CohortApplicationStatus = (typeof COHORT_APPLICATION_STATUSES)[number];

/** The longest cohort, and so the last week in which a task can be due. */
export const MAX_WEEKS = 52;

const DAY_MS = 86_400_000;

/** The last day of a week of a cohort. Week 1 starts with the cohort itself. Days are "2026-03-29". */
export const endOfWeek = (startsOn: string, week: number) =>
  new Date(Date.parse(startsOn) + (week * 7 - 1) * DAY_MS).toISOString().slice(0, 10);

const wholeNumber = (max: number) =>
  z
    .number('Enter a number.')
    .int('Use a whole number.')
    .min(1, 'Enter at least 1.')
    .max(max, `Enter at most ${max}.`);

export const cohortInputSchema = z.object({
  startsOn: z.iso.date('Enter a date.'),
  weeks: wholeNumber(MAX_WEEKS),
  weeklyHours: wholeNumber(60),
  language: z.enum(COHORT_LANGUAGES, 'Choose a language.'),
  schedule: z.string().trim().max(160, 'Use at most 160 characters.'),
  /** Where the group meets. Shown only to approved students. */
  meetingUrl: httpsUrlSchema,
  capacity: wholeNumber(1_000).nullable(),
});
export type CohortInput = z.infer<typeof cohortInputSchema>;

export const newCohortSchema = cohortInputSchema.extend({ courseId: z.uuid() });
export type NewCohortInput = z.infer<typeof newCohortSchema>;

export const cohortStatusSchema = z.object({ status: z.enum(COHORT_STATUSES) });

export const cohortApplicationSchema = z.object({
  message: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters.')
    .max(1_000, 'Use at most 1,000 characters.'),
});
export type CohortApplicationInput = z.infer<typeof cohortApplicationSchema>;

export const cohortDecisionSchema = z.object({ status: z.enum(['APPROVED', 'DECLINED']) });
export type CohortDecision = z.infer<typeof cohortDecisionSchema>['status'];

/** A cohort that visitors can apply to. */
export interface CohortCard {
  id: string;
  startsOn: string;
  endsOn: string;
  weeks: number;
  weeklyHours: number;
  language: CohortLanguage;
  schedule: string;
  /** null when the number of seats is not limited. */
  seatsLeft: number | null;
}

/** Seen by the person who applied. */
export interface MyCohort extends Omit<CohortCard, 'seatsLeft'> {
  course: { id: string; slug: string; title: string; isDemo: boolean };
  cancelled: boolean;
  status: CohortApplicationStatus;
  message: string;
  appliedAt: string;
  /** Empty until the application is approved. */
  meetingUrl: string;
}

export const managedCohortQuerySchema = paginationSchema.extend({
  status: z.enum(COHORT_STATUSES).optional(),
  course: z.uuid().optional(),
});
export type ManagedCohortQuery = z.infer<typeof managedCohortQuerySchema>;

export interface ManagedCohort extends CohortInput {
  id: string;
  status: CohortStatus;
  endsOn: string;
  course: { id: string; slug: string; title: string; isDemo: boolean };
  /** Declined ones included. Such a cohort can be cancelled but not deleted. */
  hasApplications: boolean;
  pendingCount: number;
  approvedCount: number;
}

/** Seen by the teacher of the course and by administrators. */
export interface ReceivedCohortApplication {
  id: string;
  name: string;
  email: string;
  message: string;
  status: CohortApplicationStatus;
  createdAt: string;
}
