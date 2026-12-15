import type {
  CohortApplicationInput,
  CohortApplicationStatus,
  CohortDecision,
  CohortInput,
  CohortStatus,
  ManagedCohortQuery,
  NewCohortInput,
  Paginated,
} from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import { today } from '../../lib/day.ts';
import type { Db } from '../../lib/prisma.ts';
import { cohortCardSelect, managedCohortSelect, myCohortSelect } from './cohort.mapper.ts';

export type ManagedCohortRow = Prisma.CohortGetPayload<{ select: typeof managedCohortSelect }>;

const toData = <T extends CohortInput>({ startsOn, ...cohort }: T) => ({
  ...cohort,
  startsOn: new Date(startsOn),
});

const applicantSelect = {
  email: true,
  profile: { select: { displayName: true } },
} satisfies Prisma.UserSelect;

/** Changes to one cohort. Every query is limited to it, whatever ids the client sends. */
function createCohortEditor(tx: Prisma.TransactionClient, cohortId: string) {
  return {
    read: () => tx.cohort.findUnique({ where: { id: cohortId }, select: managedCohortSelect }),

    update: (input: CohortInput) =>
      tx.cohort.update({
        where: { id: cohortId },
        data: toData(input),
        select: managedCohortSelect,
      }),

    setStatus: (status: CohortStatus) =>
      tx.cohort.update({ where: { id: cohortId }, data: { status }, select: managedCohortSelect }),

    hasApplications: async () => (await tx.cohortApplication.count({ where: { cohortId } })) > 0,

    remove: () => tx.cohort.delete({ where: { id: cohortId } }),

    /** Applications of this person to cohorts of the course that still count. */
    listOwn: (userId: string, courseId: string) =>
      tx.cohortApplication.findMany({
        where: {
          userId,
          status: { not: 'DECLINED' },
          cohort: { courseId, status: { not: 'CANCELLED' } },
        },
        select: { cohort: { select: { startsOn: true, weeks: true } } },
      }),

    hasApplied: async (userId: string) =>
      (await tx.cohortApplication.count({ where: { cohortId, userId } })) > 0,

    apply: (userId: string, input: CohortApplicationInput) =>
      tx.cohortApplication.create({ data: { ...input, cohortId, userId } }),

    findApplication: (id: string) =>
      tx.cohortApplication.findFirst({
        where: { id, cohortId },
        select: { status: true, userId: true, user: { select: applicantSelect } },
      }),

    decide: (id: string, status: CohortDecision) =>
      tx.cohortApplication.updateMany({ where: { id, cohortId }, data: { status } }),

    enroll: (userId: string, courseId: string) =>
      tx.enrollment.createMany({ data: { userId, courseId }, skipDuplicates: true }),
  };
}
export type CohortEditor = ReturnType<typeof createCohortEditor>;

export const createCohortsRepository = (db: Db) => ({
  /** Cohorts of a published course that accept applications. */
  listAccepting: (courseId: string) =>
    db.cohort.findMany({
      where: { courseId, status: 'OPEN', startsOn: { gte: today() } },
      select: cohortCardSelect,
      orderBy: [{ startsOn: 'asc' }, { id: 'asc' }],
    }),

  listMine: (userId: string, courseId?: string) =>
    db.cohortApplication.findMany({
      where: { userId, cohort: { courseId } },
      select: myCohortSelect,
      orderBy: [{ cohort: { startsOn: 'desc' } }, { id: 'desc' }],
    }),

  /** The cohort this person studies the course with. The latest one, if there were several. */
  findStudying: (userId: string, courseId: string) =>
    db.cohort.findFirst({
      where: {
        courseId,
        status: { not: 'CANCELLED' },
        applications: { some: { userId, status: 'APPROVED' } },
      },
      select: { startsOn: true },
      orderBy: [{ startsOn: 'desc' }, { id: 'desc' }],
    }),

  withdraw: (cohortId: string, userId: string) =>
    db.cohortApplication.deleteMany({
      where: { cohortId, userId, status: { not: 'DECLINED' } },
    }),

  listManaged(
    { status, course, page, pageSize }: ManagedCohortQuery,
    teacherId: string | undefined,
  ) {
    const where: Prisma.CohortWhereInput = { status, courseId: course, course: { teacherId } };
    return db.$transaction([
      db.cohort.findMany({
        where,
        select: managedCohortSelect,
        orderBy: [{ startsOn: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.cohort.count({ where }),
    ]);
  },

  countPending: (teacherId: string | undefined) =>
    db.cohortApplication.count({
      where: { status: 'PENDING', cohort: { status: { not: 'CANCELLED' }, course: { teacherId } } },
    }),

  find: (id: string) => db.cohort.findUnique({ where: { id }, select: managedCohortSelect }),

  findCourse: (id: string) => db.course.findUnique({ where: { id }, select: { teacherId: true } }),

  create: (input: NewCohortInput) =>
    db.cohort.create({ data: toData(input), select: managedCohortSelect }),

  listApplications(cohortId: string, { page, pageSize }: Pick<Paginated<0>, 'page' | 'pageSize'>) {
    return db.$transaction([
      db.cohortApplication.findMany({
        where: { cohortId },
        select: {
          id: true,
          message: true,
          status: true,
          createdAt: true,
          user: { select: applicantSelect },
        },
        // The order of the enum: those that wait for a decision come first.
        orderBy: [{ status: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.cohortApplication.count({ where: { cohortId } }),
    ]);
  },

  listEmails: async (cohortId: string, statuses: CohortApplicationStatus[]) => {
    const applications = await db.cohortApplication.findMany({
      where: { cohortId, status: { in: statuses } },
      select: { user: { select: { email: true } } },
    });
    return applications.map(({ user }) => user.email);
  },

  /**
   * Runs changes in a transaction that holds the cohort row, so that two decisions cannot give
   * away the same last seat.
   */
  edit: <T>(cohortId: string, work: (editor: CohortEditor) => Promise<T>) =>
    db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "Cohort" WHERE "id" = ${cohortId}::uuid FOR UPDATE`;
      return work(createCohortEditor(tx, cohortId));
    }),
});

export type CohortsRepository = ReturnType<typeof createCohortsRepository>;
