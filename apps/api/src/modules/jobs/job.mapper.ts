import type { JobCard } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import { toDay, today } from '../../lib/day.ts';

export const jobCardSelect = {
  id: true,
  slug: true,
  title: true,
  company: true,
  summary: true,
  type: true,
  level: true,
  workplace: true,
  location: true,
  closesOn: true,
  status: true,
  isDemo: true,
  careerPath: { select: { slug: true, title: true } },
} satisfies Prisma.JobSelect;

export const isOpen = (job: { status: string; closesOn: Date | null }) =>
  job.status === 'PUBLISHED' && (job.closesOn === null || job.closesOn >= today());

export const toJobCard = ({
  status,
  closesOn,
  ...job
}: Prisma.JobGetPayload<{ select: typeof jobCardSelect }>): JobCard => ({
  ...job,
  closesOn: closesOn && toDay(closesOn),
  isOpen: isOpen({ status, closesOn }),
});
