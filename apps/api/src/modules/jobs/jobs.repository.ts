import type {
  JobApplicationInput,
  JobInput,
  JobListQuery,
  ManagedJobQuery,
  Paginated,
} from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import { today } from '../../lib/day.ts';
import type { Db } from '../../lib/prisma.ts';
import { jobCardSelect } from './job.mapper.ts';

const managedSelect = {
  id: true,
  slug: true,
  title: true,
  company: true,
  summary: true,
  description: true,
  careerPathId: true,
  type: true,
  level: true,
  workplace: true,
  location: true,
  applyUrl: true,
  closesOn: true,
  status: true,
  isDemo: true,
  publishedAt: true,
  _count: { select: { applications: true } },
} satisfies Prisma.JobSelect;
export type ManagedJobRow = Prisma.JobGetPayload<{ select: typeof managedSelect }>;

const toData = ({ closesOn, ...job }: JobInput) => ({
  ...job,
  closesOn: closesOn === null ? null : new Date(closesOn),
});

export const createJobsRepository = (db: Db) => ({
  listOpen({ search, location, path, type, level, workplace, page, pageSize }: JobListQuery) {
    const contains = (value: string) => ({ contains: value, mode: 'insensitive' }) as const;
    const where: Prisma.JobWhereInput = {
      status: 'PUBLISHED',
      type,
      level,
      workplace,
      careerPath: path ? { slug: path } : undefined,
      location: location ? contains(location) : undefined,
      AND: [
        { OR: [{ closesOn: null }, { closesOn: { gte: today() } }] },
        search
          ? {
              OR: [
                { title: contains(search) },
                { company: contains(search) },
                { summary: contains(search) },
              ],
            }
          : {},
      ],
    };
    return db.$transaction([
      db.job.findMany({
        where,
        select: jobCardSelect,
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.job.count({ where }),
    ]);
  },

  /** Closed jobs included, so that people who applied or saved the link can still read them. */
  findPublic: (slug: string) =>
    db.job.findFirst({
      where: { slug, status: { not: 'DRAFT' } },
      select: { ...jobCardSelect, description: true, applyUrl: true },
    }),

  findForApplying: (id: string) =>
    db.job.findFirst({
      where: { id, status: { not: 'DRAFT' } },
      select: { status: true, closesOn: true, applyUrl: true },
    }),

  findApplication: (jobId: string, userId: string) =>
    db.jobApplication.findUnique({
      where: { jobId_userId: { jobId, userId } },
      select: { createdAt: true },
    }),

  apply: (jobId: string, userId: string, input: JobApplicationInput) =>
    db.jobApplication.create({ data: { ...input, jobId, userId } }),

  withdraw: (jobId: string, userId: string) =>
    db.jobApplication.deleteMany({ where: { jobId, userId } }),

  listMine: (userId: string) =>
    db.jobApplication.findMany({
      where: { userId },
      select: { message: true, link: true, createdAt: true, job: { select: jobCardSelect } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),

  listManaged({ search, status, page, pageSize }: ManagedJobQuery) {
    const where: Prisma.JobWhereInput = {
      status,
      OR: search
        ? [
            { title: { contains: search, mode: 'insensitive' } },
            { company: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    };
    return db.$transaction([
      db.job.findMany({
        where,
        select: {
          id: true,
          title: true,
          company: true,
          status: true,
          isDemo: true,
          closesOn: true,
          _count: { select: { applications: true } },
        },
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.job.count({ where }),
    ]);
  },

  find: (id: string) => db.job.findUnique({ where: { id }, select: managedSelect }),

  slugExists: async (slug: string) => (await db.job.count({ where: { slug } })) > 0,

  careerPathExists: async (id: string) => (await db.careerPath.count({ where: { id } })) > 0,

  create: (input: JobInput, slug: string) =>
    db.job.create({ data: { ...toData(input), slug }, select: managedSelect }),

  update: (id: string, input: JobInput) =>
    db.job.update({ where: { id }, data: toData(input), select: managedSelect }),

  setStatus: (id: string, status: 'PUBLISHED' | 'CLOSED', publishedAt: Date) =>
    db.job.update({ where: { id }, data: { status, publishedAt }, select: managedSelect }),

  /** The status is part of the condition, so a job published a moment ago stays. */
  removeDraft: (id: string) => db.job.deleteMany({ where: { id, status: 'DRAFT' } }),

  listApplications: (jobId: string, { page, pageSize }: Pick<Paginated<0>, 'page' | 'pageSize'>) =>
    db.$transaction([
      db.jobApplication.findMany({
        where: { jobId },
        select: {
          id: true,
          message: true,
          link: true,
          createdAt: true,
          user: { select: { email: true, profile: { select: { displayName: true } } } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.jobApplication.count({ where: { jobId } }),
    ]),
});

export type JobsRepository = ReturnType<typeof createJobsRepository>;
