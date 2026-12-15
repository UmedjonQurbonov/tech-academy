import type { AssessmentAnswers, AnswerInput } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';
import { courseCardSelect } from '../courses/course.mapper.ts';
import type { Outcome } from './scoring.ts';

const HISTORY_LIMIT = 50;
const attemptSelect = {
  id: true,
  completedAt: true,
  outcome: true,
  answers: { select: { questionId: true, optionId: true } },
} as const;

/** Operations on one attempt whose row is locked, see `edit`. */
const createAttemptEditor = (tx: Prisma.TransactionClient, attemptId: string) => ({
  async saveAnswers(answers: AnswerInput[]) {
    const questionId = { in: answers.map((answer) => answer.questionId) };
    await tx.assessmentAnswer.deleteMany({ where: { attemptId, questionId } });
    await tx.assessmentAnswer.createMany({
      data: answers.map((answer) => ({ ...answer, attemptId })),
    });
  },
  complete: (outcome: Outcome) =>
    tx.assessmentAttempt.update({
      where: { id: attemptId },
      data: { completedAt: new Date(), outcome },
    }),
});

export type AttemptEditor = ReturnType<typeof createAttemptEditor>;

export const toAnswerRows = (answers: AssessmentAnswers): AnswerInput[] =>
  Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId }));

export const createAssessmentRepository = (db: Db) => ({
  /** Returns the unfinished attempt with `answers` added, creating the attempt if needed. */
  start: (userId: string, answers: AnswerInput[]) =>
    db.$transaction(async (tx) => {
      // Two tabs opened at once must not create two unfinished attempts.
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`;
      const { id } =
        (await tx.assessmentAttempt.findFirst({ where: { userId, completedAt: null } })) ??
        (await tx.assessmentAttempt.create({ data: { userId } }));
      await tx.$queryRaw`SELECT 1 FROM "AssessmentAttempt" WHERE "id" = ${id}::uuid FOR UPDATE`;
      await createAttemptEditor(tx, id).saveAnswers(answers);
      return tx.assessmentAttempt.findUniqueOrThrow({ where: { id }, select: attemptSelect });
    }),

  /** Holds the attempt's row, so that an answer cannot slip in while the result is calculated. */
  edit: <T>(
    userId: string,
    attemptId: string,
    work: (
      attempt: Prisma.AssessmentAttemptGetPayload<{ select: typeof attemptSelect }> | null,
      editor: AttemptEditor,
    ) => Promise<T>,
  ) =>
    db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "AssessmentAttempt" WHERE "id" = ${attemptId}::uuid FOR UPDATE`;
      const attempt = await tx.assessmentAttempt.findFirst({
        where: { id: attemptId, userId },
        select: attemptSelect,
      });
      return work(attempt, createAttemptEditor(tx, attemptId));
    }),

  findCompleted: (userId: string, attemptId: string) =>
    db.assessmentAttempt.findFirst({
      where: { id: attemptId, userId, completedAt: { not: null } },
      select: { id: true, completedAt: true, outcome: true },
    }),

  findUnfinished: (userId: string) =>
    db.assessmentAttempt.findFirst({
      where: { userId, completedAt: null },
      select: attemptSelect,
    }),

  listCompleted: (userId: string) =>
    db.assessmentAttempt.findMany({
      where: { userId, completedAt: { not: null } },
      select: { id: true, completedAt: true, outcome: true },
      orderBy: [{ completedAt: 'desc' }, { id: 'desc' }],
      take: HISTORY_LIMIT,
    }),

  findPaths: (slugs: string[]) =>
    db.careerPath.findMany({
      where: { slug: { in: slugs } },
      select: {
        slug: true,
        title: true,
        summary: true,
        skills: true,
        courses: {
          where: { status: 'PUBLISHED' },
          select: courseCardSelect,
          orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
          take: 2,
        },
      },
    }),

  findPathTitles: (slugs: string[]) =>
    db.careerPath.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, title: true },
    }),
});

export type AssessmentRepository = ReturnType<typeof createAssessmentRepository>;
