import { randomUUID } from 'node:crypto';
import type { MentorMessageStatus, MentorProvider, MentorSettings } from '@wta/shared';
import { toDay, today } from '../../lib/day.ts';
import type { Db } from '../../lib/prisma.ts';

const LIST_LIMIT = 50;
const COURSES_LIMIT = 60;
const DAY_MS = 86_400_000;
const summarySelect = { id: true, title: true, lastMessageAt: true } as const;
const messageSelect = {
  id: true,
  role: true,
  content: true,
  status: true,
  createdAt: true,
} as const;

/** Conversations older than this count as deleted, even before the clean-up. */
const oldest = (keepDays: number) => new Date(Date.now() - keepDays * DAY_MS);

export const createMentorRepository = (db: Db) => ({
  /** A consent to another provider does not count. */
  async findSettings(userId: string, provider: MentorProvider): Promise<MentorSettings | null> {
    const row = await db.mentorSettings.findUnique({ where: { userId, provider } });
    return (
      row && {
        keepDays: row.keepDays as MentorSettings['keepDays'],
        shareProfile: row.shareProfile,
      }
    );
  },

  saveSettings: (userId: string, settings: MentorSettings, provider: MentorProvider) =>
    db.$transaction([
      // So that the new consent gets its own date.
      db.mentorSettings.deleteMany({ where: { userId, provider: { not: provider } } }),
      db.mentorSettings.upsert({
        where: { userId },
        create: { userId, provider, ...settings },
        update: settings,
      }),
    ]),

  /** Withdraws the consent, so everything written under it goes too. */
  forget: (userId: string) =>
    db.$transaction([
      db.mentorConversation.deleteMany({ where: { userId } }),
      db.mentorSettings.deleteMany({ where: { userId } }),
    ]),

  listConversations: (userId: string, keepDays: number) =>
    db.mentorConversation.findMany({
      where: { userId, lastMessageAt: { gte: oldest(keepDays) } },
      select: summarySelect,
      orderBy: [{ lastMessageAt: 'desc' }, { id: 'desc' }],
      take: LIST_LIMIT,
    }),

  findConversation: (userId: string, id: string, keepDays: number) =>
    db.mentorConversation.findFirst({
      where: { id, userId, lastMessageAt: { gte: oldest(keepDays) } },
      select: { ...summarySelect, messages: { select: messageSelect, orderBy: { id: 'asc' } } },
    }),

  createConversation: (userId: string, title: string) =>
    db.mentorConversation.create({ data: { userId, title }, select: summarySelect }),

  async deleteConversation(userId: string, id: string): Promise<boolean> {
    const { count } = await db.mentorConversation.deleteMany({ where: { id, userId } });
    return count > 0;
  },

  addMessage: (
    conversationId: string,
    message: { role: 'STUDENT' | 'AIRA'; content: string; status?: MentorMessageStatus },
  ) =>
    db.$transaction(async (tx) => {
      await tx.mentorConversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      });
      return tx.mentorMessage.create({
        data: { conversationId, ...message },
        select: messageSelect,
      });
    }),

  deleteMessage: (id: string) => db.mentorMessage.deleteMany({ where: { id } }),

  async countQuestions(userId: string): Promise<{ own: number; all: number }> {
    const day = today();
    const [own, all] = await Promise.all([
      db.mentorUsage.findUnique({ where: { userId_day: { userId, day } } }),
      db.mentorUsage.aggregate({ where: { day }, _sum: { questions: true } }),
    ]);
    return { own: own?.questions ?? 0, all: all._sum.questions ?? 0 };
  },

  /**
   * One answer at a time for each student. Answers with its id, or null while another is being
   * written. One whose instance died stops counting after the longest time an answer can take.
   */
  async beginAnswer(userId: string): Promise<string | null> {
    const id = randomUUID();
    const rows = await db.$queryRaw<unknown[]>`
      INSERT INTO "MentorAnswer" AS a ("userId", "id") VALUES (${userId}::uuid, ${id}::uuid)
      ON CONFLICT ("userId") DO UPDATE SET "id" = EXCLUDED."id", "startedAt" = now(), "isStopped" = false
      WHERE a."startedAt" < now() - interval '5 minutes'
      RETURNING a."id"`;
    return rows.length > 0 ? id : null;
  },

  stopAnswer: (userId: string) =>
    db.mentorAnswer.updateMany({ where: { userId }, data: { isStopped: true } }),

  /** An answer that is no longer there, because the account is gone, counts as stopped. */
  async isAnswerStopped(userId: string, id: string): Promise<boolean> {
    return (await db.mentorAnswer.count({ where: { userId, id, isStopped: false } })) === 0;
  },

  endAnswer: (userId: string, id: string) => db.mentorAnswer.deleteMany({ where: { userId, id } }),

  /** Counts a question unless the student has used up her day. Answers whether it was counted. */
  async takeQuestion(userId: string, limit: number): Promise<boolean> {
    const rows = await db.$queryRaw<unknown[]>`
      INSERT INTO "MentorUsage" ("userId", "day", "questions") VALUES (${userId}::uuid, ${toDay(today())}::date, 1)
      ON CONFLICT ("userId", "day") DO UPDATE SET "questions" = "MentorUsage"."questions" + 1
      WHERE "MentorUsage"."questions" < ${limit}
      RETURNING "questions"`;
    return rows.length > 0;
  },

  giveQuestionBack: (userId: string) =>
    db.mentorUsage.updateMany({
      where: { userId, day: today(), questions: { gt: 0 } },
      data: { questions: { decrement: 1 } },
    }),

  addTokens: (userId: string, inputTokens: number, outputTokens: number) =>
    db.mentorUsage.updateMany({
      where: { userId, day: today() },
      data: { inputTokens: { increment: inputTokens }, outputTokens: { increment: outputTokens } },
    }),

  /** Deletes the conversations whose time, chosen by their owners, has run out. */
  deleteExpired: () => db.$executeRaw`
    DELETE FROM "MentorConversation" c USING "MentorSettings" s
    WHERE s."userId" = c."userId" AND c."lastMessageAt" < now() - s."keepDays" * interval '1 day'`,

  async findCatalogue() {
    const [paths, courses] = await Promise.all([
      db.careerPath.findMany({
        select: { slug: true, title: true, summary: true },
        orderBy: { position: 'asc' },
      }),
      db.course.findMany({
        where: { status: 'PUBLISHED' },
        select: {
          slug: true,
          title: true,
          summary: true,
          level: true,
          careerPath: { select: { title: true } },
        },
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        take: COURSES_LIMIT,
      }),
    ]);
    return {
      paths,
      courses: courses.map(({ careerPath, ...course }) => ({
        ...course,
        pathTitle: careerPath.title,
      })),
    };
  },
});

export type MentorRepository = ReturnType<typeof createMentorRepository>;
