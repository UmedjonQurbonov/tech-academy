import type { ReviewInput, SubmissionInput, SubmissionListQuery } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';
import { submissionSelect } from './submission.mapper.ts';

const courseSelect = { id: true, title: true, teacherId: true } satisfies Prisma.CourseSelect;

const receivedSelect = {
  id: true,
  ...submissionSelect,
  lesson: {
    select: {
      id: true,
      title: true,
      task: true,
      dueWeek: true,
      module: { select: { course: { select: courseSelect } } },
    },
  },
  enrollment: {
    select: {
      userId: true,
      user: { select: { email: true, language: true, profile: { select: { displayName: true } } } },
    },
  },
} satisfies Prisma.SubmissionSelect;

export const createSubmissionsRepository = (db: Db) => ({
  /** The student's enrollment, if the lesson has a task to hand in. */
  findEnrollment: (userId: string, lessonId: string) =>
    db.enrollment.findFirst({
      where: {
        userId,
        course: { modules: { some: { lessons: { some: { id: lessonId, isAssignment: true } } } } },
      },
      select: { id: true },
    }),

  /** Saves the work unless the teacher has accepted it already. Answers whether it was saved. */
  save: (enrollmentId: string, lessonId: string, input: SubmissionInput) =>
    db.$transaction(async (tx) => {
      const submittedAt = new Date();
      const created = await tx.submission.createMany({
        data: { ...input, enrollmentId, lessonId, submittedAt },
        skipDuplicates: true,
      });
      const { count } = created.count
        ? created
        : await tx.submission.updateMany({
            where: { enrollmentId, lessonId, status: { not: 'ACCEPTED' } },
            data: { ...input, submittedAt, status: 'SUBMITTED' },
          });
      if (count > 0) {
        await tx.enrollment.update({
          where: { id: enrollmentId },
          data: { lastActivityAt: submittedAt },
        });
      }
      return count > 0;
    }),

  list({ status, page, pageSize }: SubmissionListQuery, teacherId: string | undefined) {
    const where: Prisma.SubmissionWhereInput = {
      status,
      lesson: { module: { course: { teacherId } } },
    };
    return db.$transaction([
      db.submission.findMany({
        where,
        select: receivedSelect,
        // What waits for an answer is read in the order it came. The rest, newest first.
        orderBy:
          status === 'SUBMITTED'
            ? [{ submittedAt: 'asc' }, { id: 'asc' }]
            : [{ submittedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.submission.count({ where }),
    ]);
  },

  find: (id: string) => db.submission.findUnique({ where: { id }, select: receivedSelect }),

  /** Only if the work is still the version the teacher has read. Answers whether it was. */
  review: async (id: string, { submittedAt, ...answer }: ReviewInput) => {
    const { count } = await db.submission.updateMany({
      where: { id, submittedAt },
      data: { ...answer, reviewedAt: new Date() },
    });
    return count > 0;
  },
});

export type SubmissionsRepository = ReturnType<typeof createSubmissionsRepository>;
