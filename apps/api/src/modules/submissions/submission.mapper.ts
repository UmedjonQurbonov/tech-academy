import type { Submission } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';

export const submissionSelect = {
  text: true,
  link: true,
  status: true,
  submittedAt: true,
  feedback: true,
  reviewedAt: true,
} satisfies Prisma.SubmissionSelect;

export const toSubmission = ({
  submittedAt,
  reviewedAt,
  ...submission
}: Prisma.SubmissionGetPayload<{ select: typeof submissionSelect }>): Submission => ({
  ...submission,
  submittedAt: submittedAt.toISOString(),
  reviewedAt: reviewedAt?.toISOString() ?? null,
});
