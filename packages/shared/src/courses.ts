import { z } from './zod.ts';
import type { Paginated } from './api.ts';
import { httpsUrlSchema, paginationSchema, searchSchema } from './api.ts';
import { currentPathSlug } from './career-paths.ts';
import type { CohortCard, CohortLanguage, MyCohort } from './cohorts.ts';
import { MAX_WEEKS } from './cohorts.ts';
import { parseVideoUrl } from './video.ts';

export const COURSE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
export type CourseLevel = (typeof COURSE_LEVELS)[number];

export const COURSE_FORMATS = ['READING', 'VIDEO', 'PRACTICE'] as const;
export type CourseFormat = (typeof COURSE_FORMATS)[number];

export const COURSE_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export type CourseStatus = (typeof COURSE_STATUSES)[number];

/** Catalogue duration filter, in minutes: from (inclusive) and to (exclusive). */
export const COURSE_DURATIONS = {
  short: { from: 0, to: 120 },
  medium: { from: 120, to: 600 },
  long: { from: 600, to: undefined },
} as const;
export type CourseDuration = keyof typeof COURSE_DURATIONS;

export const COURSE_SORTS = ['newest', 'title', 'shortest'] as const;
export type CourseSort = (typeof COURSE_SORTS)[number];

const durations = Object.keys(COURSE_DURATIONS) as [CourseDuration, ...CourseDuration[]];

export const courseListQuerySchema = paginationSchema.extend({
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  search: searchSchema,
  path: z.string().max(80).transform(currentPathSlug).optional(),
  level: z.enum(COURSE_LEVELS).optional(),
  format: z.enum(COURSE_FORMATS).optional(),
  duration: z.enum(durations).optional(),
  sort: z.enum(COURSE_SORTS).default('newest'),
});
export type CourseListQuery = z.infer<typeof courseListQuerySchema>;

const titleSchema = z
  .string()
  .trim()
  .min(3, 'Use at least 3 characters.')
  .max(120, 'Use at most 120 characters.');

export const courseInputSchema = z.object({
  title: titleSchema,
  summary: z
    .string()
    .trim()
    .min(10, 'Describe the course in at least 10 characters.')
    .max(240, 'Use at most 240 characters.'),
  // A draft may leave these empty. Publishing requires them.
  description: z.string().trim().max(10_000, 'Use at most 10,000 characters.'),
  outcomes: z
    .array(z.string().trim().min(1).max(160, 'Keep each outcome under 160 characters.'))
    .max(8, 'List at most 8 outcomes.'),
  careerPathId: z.uuid('Choose a career path.'),
  level: z.enum(COURSE_LEVELS, 'Choose a level.'),
  format: z.enum(COURSE_FORMATS, 'Choose a format.'),
});
export type CourseInput = z.infer<typeof courseInputSchema>;

export const courseStatusSchema = z.object({ status: z.enum(['PUBLISHED', 'ARCHIVED']) });

/** An administrator hands a course over to another teacher. */
export const courseTeacherSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Enter the email of the new teacher.').max(254),
});
export type CourseTeacherInput = z.infer<typeof courseTeacherSchema>;

export const moduleInputSchema = z.object({ title: titleSchema });
export const orderSchema = z.object({ ids: z.array(z.uuid()).min(1).max(200) });

export const lessonMaterialSchema = z.object({
  title: z.string().trim().min(1, 'Name the material.').max(120, 'Use at most 120 characters.'),
  url: httpsUrlSchema.refine((value) => value !== '', 'Add a link.'),
});
export type LessonMaterial = z.infer<typeof lessonMaterialSchema>;

export const lessonInputSchema = z
  .object({
    title: titleSchema,
    content: z.string().trim().max(50_000, 'Use at most 50,000 characters.'),
    videoUrl: z
      .string()
      .trim()
      .max(300)
      .refine((value) => value === '' || parseVideoUrl(value) !== undefined, {
        message: 'Use a YouTube or Vimeo video link.',
      }),
    task: z.string().trim().max(5_000, 'Use at most 5,000 characters.'),
    /** Whether students hand in the task and get an answer. */
    isAssignment: z.boolean(),
    /** For students of a cohort, the task is due at the end of this week. */
    dueWeek: z
      .number('Enter the number of a week.')
      .int('Use a whole number.')
      .min(1, 'Enter at least 1.')
      .max(MAX_WEEKS, `Enter at most ${MAX_WEEKS}.`)
      .nullable(),
    materials: z.array(lessonMaterialSchema).max(10, 'Add at most 10 materials.'),
    durationMinutes: z
      .number('Enter the number of minutes.')
      .int('Use whole minutes.')
      .min(1, 'Enter at least 1 minute.')
      .max(600, 'Split lessons longer than 600 minutes.'),
  })
  .refine((lesson) => lesson.content !== '' || lesson.videoUrl !== '', {
    message: 'Add lesson text or a video link.',
    path: ['content'],
  })
  .refine((lesson) => !lesson.isAssignment || lesson.task !== '', {
    message: 'Describe the task that students hand in.',
    path: ['task'],
  })
  .transform((lesson) => (lesson.isAssignment ? lesson : { ...lesson, dueWeek: null }));
export type LessonInput = z.infer<typeof lessonInputSchema>;

export interface CareerPathSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
}

export interface CourseCard {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: CourseLevel;
  format: CourseFormat;
  isDemo: boolean;
  lessonCount: number;
  durationMinutes: number;
  careerPath: { slug: string; title: string };
  teacherName: string;
  /** The first cohort that people can still apply to. */
  nextCohort: { startsOn: string; weeks: number; language: CohortLanguage } | null;
}

export interface CareerPathDetail extends CareerPathSummary {
  description: string;
  tasks: string[];
  skills: string[];
  /** Where to begin learning, in order. */
  steps: string[];
  courses: CourseCard[];
}

export interface LessonOutline {
  id: string;
  title: string;
  durationMinutes: number;
  isAssignment: boolean;
}

export interface CourseDetail extends CourseCard {
  description: string;
  outcomes: string[];
  modules: { id: string; title: string; lessons: LessonOutline[] }[];
  teacher: { headline: string; bio: string };
  /** Those that accept applications, the earliest first. */
  cohorts: CohortCard[];
  /** For the signed-in visitor. */
  enrolled: boolean;
  /** The visitor's application to a cohort of this course that is not over. */
  application: MyCohort | null;
}

export interface ManagedCourseListItem {
  id: string;
  title: string;
  status: CourseStatus;
  isDemo: boolean;
  teacherName: string;
  lessonCount: number;
  studentCount: number;
  updatedAt: string;
}

export const managedCourseQuerySchema = paginationSchema.extend({
  search: searchSchema,
  status: z.enum(COURSE_STATUSES).optional(),
});
export type ManagedCourseQuery = z.infer<typeof managedCourseQuerySchema>;
export type ManagedCoursePage = Paginated<ManagedCourseListItem>;

/** Everything the course editor needs except lesson texts, which load one at a time. */
export interface ManagedCourse extends CourseInput {
  id: string;
  slug: string;
  status: CourseStatus;
  isDemo: boolean;
  teacherName: string;
  studentCount: number;
  lessonCount: number;
  durationMinutes: number;
  modules: { id: string; title: string; lessons: LessonOutline[] }[];
}

export interface ManagedLesson extends LessonInput {
  id: string;
  moduleId: string;
}
