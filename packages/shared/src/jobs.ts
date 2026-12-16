import { z } from './zod.ts';
import { httpsUrlSchema, paginationSchema, searchSchema } from './api.ts';
import { currentPathSlug } from './career-paths.ts';

export const JOB_TYPES = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT'] as const;
export type JobType = (typeof JOB_TYPES)[number];

export const JOB_LEVELS = ['JUNIOR', 'MIDDLE', 'SENIOR'] as const;
export type JobLevel = (typeof JOB_LEVELS)[number];

export const JOB_WORKPLACES = ['ON_SITE', 'HYBRID', 'REMOTE'] as const;
export type JobWorkplace = (typeof JOB_WORKPLACES)[number];

export const JOB_STATUSES = ['DRAFT', 'PUBLISHED', 'CLOSED'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const jobListQuerySchema = paginationSchema.extend({
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  search: searchSchema,
  path: z.string().max(80).transform(currentPathSlug).optional(),
  type: z.enum(JOB_TYPES).optional(),
  level: z.enum(JOB_LEVELS).optional(),
  workplace: z.enum(JOB_WORKPLACES).optional(),
  location: searchSchema,
});
export type JobListQuery = z.infer<typeof jobListQuerySchema>;

export const jobInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .max(120, 'Use at most 120 characters.'),
  company: z
    .string()
    .trim()
    .min(1, 'Enter the name of the employer.')
    .max(120, 'Use at most 120 characters.'),
  summary: z
    .string()
    .trim()
    .min(10, 'Describe the job in at least 10 characters.')
    .max(240, 'Use at most 240 characters.'),
  description: z.string().trim().max(10_000, 'Use at most 10,000 characters.'),
  careerPathId: z.uuid('Choose a career path.'),
  type: z.enum(JOB_TYPES, 'Choose a type.'),
  level: z.enum(JOB_LEVELS, 'Choose a level.'),
  workplace: z.enum(JOB_WORKPLACES, 'Choose a workplace.'),
  location: z
    .string()
    .trim()
    .min(2, 'Enter a city or country.')
    .max(120, 'Use at most 120 characters.'),
  /** The employer's own page. When empty, people apply on this site. */
  applyUrl: httpsUrlSchema,
  /** The last day to apply, "2026-03-29". */
  closesOn: z.iso.date('Enter a date.').nullable(),
});
export type JobInput = z.infer<typeof jobInputSchema>;

export const jobStatusSchema = z.object({ status: z.enum(['PUBLISHED', 'CLOSED']) });

export const jobApplicationSchema = z.object({
  message: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters about yourself.')
    .max(3_000, 'Use at most 3,000 characters.'),
  link: httpsUrlSchema,
});
export type JobApplicationInput = z.infer<typeof jobApplicationSchema>;

export interface JobCard {
  id: string;
  slug: string;
  title: string;
  company: string;
  summary: string;
  type: JobType;
  level: JobLevel;
  workplace: JobWorkplace;
  location: string;
  closesOn: string | null;
  /** Whether it still accepts applications. */
  isOpen: boolean;
  isDemo: boolean;
  careerPath: { slug: string; title: string };
}

export interface JobDetail extends JobCard {
  description: string;
  applyUrl: string;
  /** When the signed-in visitor applied. */
  appliedAt: string | null;
}

/** Seen by the person who applied. */
export interface MyJobApplication extends JobApplicationInput {
  createdAt: string;
  job: JobCard;
}

/** Seen by administrators. */
export interface ReceivedJobApplication extends JobApplicationInput {
  id: string;
  createdAt: string;
  name: string;
  email: string;
}

export const managedJobQuerySchema = paginationSchema.extend({
  search: searchSchema,
  status: z.enum(JOB_STATUSES).optional(),
});
export type ManagedJobQuery = z.infer<typeof managedJobQuerySchema>;

export interface ManagedJob extends JobInput {
  id: string;
  slug: string;
  status: JobStatus;
  isDemo: boolean;
  applicationCount: number;
}
export type ManagedJobListItem = Pick<
  ManagedJob,
  'id' | 'title' | 'company' | 'status' | 'isDemo' | 'closesOn' | 'applicationCount'
>;
