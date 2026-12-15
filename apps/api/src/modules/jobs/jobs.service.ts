import type {
  JobApplicationInput,
  JobCard,
  JobDetail,
  JobInput,
  JobListQuery,
  ManagedJob,
  ManagedJobListItem,
  ManagedJobQuery,
  MyJobApplication,
  Paginated,
  ReceivedJobApplication,
} from '@wta/shared';
import { Prisma } from '../../generated/prisma/client.ts';
import { toDay, today } from '../../lib/day.ts';
import { AppError, conflict, notFound } from '../../lib/errors.ts';
import { uniqueSlug } from '../../lib/slug.ts';
import { isOpen, toJobCard } from './job.mapper.ts';
import type { JobsRepository, ManagedJobRow } from './jobs.repository.ts';

const toManaged = ({ _count, publishedAt, closesOn, ...job }: ManagedJobRow): ManagedJob => ({
  ...job,
  closesOn: closesOn && toDay(closesOn),
  applicationCount: _count.applications,
});

export function createJobsService(repository: JobsRepository) {
  async function requireJob(id: string) {
    const job = await repository.find(id);
    if (!job) throw notFound('Job');
    return job;
  }

  async function requireCareerPath(id: string) {
    if (!(await repository.careerPathExists(id))) {
      const message = 'Choose a career path from the list.';
      throw new AppError(400, 'VALIDATION_ERROR', message, { careerPathId: message });
    }
  }

  return {
    async list(query: JobListQuery): Promise<Paginated<JobCard>> {
      const [jobs, total] = await repository.listOpen(query);
      return { items: jobs.map(toJobCard), page: query.page, pageSize: query.pageSize, total };
    },

    async getPublic(slug: string, userId: string | undefined): Promise<JobDetail> {
      const job = await repository.findPublic(slug);
      if (!job) throw notFound('Job');
      const { description, applyUrl, ...card } = job;
      const application = userId && (await repository.findApplication(job.id, userId));
      return {
        ...toJobCard(card),
        description,
        applyUrl,
        appliedAt: application ? application.createdAt.toISOString() : null,
      };
    },

    async apply(userId: string, jobId: string, input: JobApplicationInput): Promise<void> {
      const job = await repository.findForApplying(jobId);
      if (!job) throw notFound('Job');
      if (!isOpen(job)) throw conflict('This job no longer accepts applications.');
      if (job.applyUrl) throw conflict('Apply on the employer’s website.');
      await repository.apply(jobId, userId, input).catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          throw conflict('You have already applied for this job.');
        }
        throw error;
      });
    },

    async withdraw(userId: string, jobId: string): Promise<void> {
      const { count } = await repository.withdraw(jobId, userId);
      if (count === 0) throw notFound('Application');
    },

    async listMine(userId: string): Promise<MyJobApplication[]> {
      const applications = await repository.listMine(userId);
      return applications.map(({ job, createdAt, ...application }) => ({
        ...application,
        createdAt: createdAt.toISOString(),
        job: toJobCard(job),
      }));
    },

    async listManaged(query: ManagedJobQuery): Promise<Paginated<ManagedJobListItem>> {
      const [jobs, total] = await repository.listManaged(query);
      const items = jobs.map(({ _count, closesOn, ...job }) => ({
        ...job,
        closesOn: closesOn && toDay(closesOn),
        applicationCount: _count.applications,
      }));
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    getManaged: async (id: string): Promise<ManagedJob> => toManaged(await requireJob(id)),

    async create(input: JobInput): Promise<ManagedJob> {
      await requireCareerPath(input.careerPathId);
      const slug = await uniqueSlug(input.title, 'job', repository.slugExists);
      return toManaged(await repository.create(input, slug));
    },

    async update(id: string, input: JobInput): Promise<ManagedJob> {
      const job = await requireJob(id);
      await requireCareerPath(input.careerPathId);
      if (job.status !== 'DRAFT' && !input.description) {
        throw conflict('A published job needs a description.');
      }
      return toManaged(await repository.update(id, input));
    },

    async setStatus(id: string, status: 'PUBLISHED' | 'CLOSED'): Promise<ManagedJob> {
      const job = await requireJob(id);
      if (status === 'CLOSED' && job.status === 'DRAFT') {
        throw conflict('Delete the draft instead.');
      }
      if (status === 'PUBLISHED') {
        if (!job.description) throw conflict('Add a description before publishing.');
        if (job.closesOn && job.closesOn < today()) {
          throw conflict('The last day to apply has passed. Choose a later one.');
        }
      }
      return toManaged(await repository.setStatus(id, status, job.publishedAt ?? new Date()));
    },

    /** Only drafts: people may have applied for a published job. */
    async remove(id: string): Promise<void> {
      await requireJob(id);
      const { count } = await repository.removeDraft(id);
      if (count === 0) throw conflict('Only drafts can be deleted. Close the job instead.');
    },

    async listApplications(
      id: string,
      query: Pick<Paginated<0>, 'page' | 'pageSize'>,
    ): Promise<Paginated<ReceivedJobApplication>> {
      await requireJob(id);
      const [applications, total] = await repository.listApplications(id, query);
      const items = applications.map(({ user, createdAt, ...application }) => ({
        ...application,
        createdAt: createdAt.toISOString(),
        name: user.profile?.displayName ?? '',
        email: user.email,
      }));
      return { items, ...query, total };
    },
  };
}

export type JobsService = ReturnType<typeof createJobsService>;
