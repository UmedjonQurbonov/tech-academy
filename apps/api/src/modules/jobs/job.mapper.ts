import type { JobCard } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';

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

/** Midnight UTC, which is how PostgreSQL dates arrive here. */
export const today = () => new Date(new Date().toISOString().slice(0, 10));

export const toDay = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null;

export const isOpen = (job: { status: string; closesOn: Date | null }) =>
  job.status === 'PUBLISHED' && (job.closesOn === null || job.closesOn >= today());

export const toJobCard = ({
  status,
  closesOn,
  ...job
}: Prisma.JobGetPayload<{ select: typeof jobCardSelect }>): JobCard => ({
  ...job,
  closesOn: toDay(closesOn),
  isOpen: isOpen({ status, closesOn }),
});
