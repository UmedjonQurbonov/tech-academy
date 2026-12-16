import { z } from './zod.ts';
import { httpsUrlSchema, paginationSchema } from './api.ts';

export const SUBMISSION_STATUSES = ['SUBMITTED', 'CHANGES_REQUESTED', 'ACCEPTED'] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const submissionInputSchema = z
  .object({
    text: z.string().trim().max(5_000, 'Use at most 5,000 characters.'),
    link: httpsUrlSchema,
  })
  .refine(({ text, link }) => text !== '' || link !== '', {
    message: 'Write about your work or add a link to it.',
    path: ['text'],
  });
export type SubmissionInput = z.infer<typeof submissionInputSchema>;

export const reviewSchema = z
  .object({
    status: z.enum(['CHANGES_REQUESTED', 'ACCEPTED']),
    feedback: z.string().trim().max(3_000, 'Use at most 3,000 characters.'),
    /** Which version was read, so that nobody reviews a text that has changed meanwhile. */
    submittedAt: z.iso.datetime(),
  })
  .refine(({ status, feedback }) => status === 'ACCEPTED' || feedback !== '', {
    message: 'Say what to change.',
    path: ['feedback'],
  });
export type ReviewInput = z.infer<typeof reviewSchema>;

/** Seen by the student whose work it is. */
export interface Submission extends SubmissionInput {
  status: SubmissionStatus;
  submittedAt: string;
  feedback: string;
  reviewedAt: string | null;
}

export const submissionListQuerySchema = paginationSchema.extend({
  status: z.enum(SUBMISSION_STATUSES).optional(),
});
export type SubmissionListQuery = z.infer<typeof submissionListQuerySchema>;

export interface ReceivedSubmissionListItem {
  id: string;
  studentName: string;
  lessonTitle: string;
  course: { id: string; title: string };
  status: SubmissionStatus;
  submittedAt: string;
}

/** Seen by the teacher of the course and by administrators. */
export interface ReceivedSubmission extends ReceivedSubmissionListItem, Submission {
  task: string;
  /** When it was due in the student's cohort. */
  dueOn: string | null;
}
