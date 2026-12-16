import { STATS_DAYS, STATS_MONTHS } from '@wta/shared';
import { toDay, today } from '../../lib/day.ts';
import type { Db } from '../../lib/prisma.ts';

const WAITING_SHOWN = 3;

const recently = () => new Date(Date.now() - STATS_DAYS * 86_400_000);
const pending = { status: 'PENDING', cohort: { status: { not: 'CANCELLED' } } } as const;

/** Figures for administrators. Each query counts rows as they are now; nothing is stored. */
export const createStatsRepository = (db: Db) => ({
  async countUsers() {
    const [total, recent] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: recently() } } }),
    ]);
    return { total, recent };
  },

  countActiveStudents: () =>
    db.user.count({ where: { enrollments: { some: { lastActivityAt: { gte: recently() } } } } }),

  async countLiveCohorts(): Promise<number> {
    const day = toDay(today());
    const rows = await db.$queryRaw<{ count: number }[]>`
      SELECT count(*)::int AS count FROM "Cohort"
      WHERE "status" <> 'CANCELLED' AND "startsOn" <= ${day}::date
        AND "startsOn" + "weeks" * 7 > ${day}::date`;
    return rows[0]?.count ?? 0;
  },

  countPending: () => db.cohortApplication.count({ where: pending }),

  /** Those who have waited longest. */
  listWaiting: () =>
    db.cohortApplication.findMany({
      where: pending,
      select: {
        id: true,
        cohortId: true,
        createdAt: true,
        user: { select: { profile: { select: { displayName: true } } } },
        cohort: { select: { startsOn: true, course: { select: { title: true } } } },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: WAITING_SHOWN,
    }),

  async countAssessments() {
    const [completed, started] = await Promise.all([
      db.assessmentAttempt.count({ where: { completedAt: { not: null } } }),
      db.assessmentAttempt.count(),
    ]);
    return { completed, started };
  },

  countReaders: () =>
    db.user.count({
      where: { OR: [{ readings: { some: {} } }, { posts: { some: { bookId: { not: null } } } }] },
    }),

  async countCourses() {
    const [published, enrollments] = await Promise.all([
      db.course.count({ where: { status: 'PUBLISHED' } }),
      db.enrollment.count(),
    ]);
    return { published, enrollments };
  },

  async findEvents() {
    const where = { status: 'PUBLISHED', startsAt: { gt: new Date() } } as const;
    const [upcoming, next] = await Promise.all([
      db.event.count({ where }),
      db.event.findFirst({
        where,
        select: { id: true, title: true, startsAt: true, timeZone: true },
        orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
      }),
    ]);
    return { upcoming, next };
  },

  /** Every month is in the answer, also one in which nothing happened. */
  countByMonth: () => db.$queryRaw<{ month: string; enrollments: number; assessments: number }[]>`
    WITH months AS (
      SELECT generate_series(
        date_trunc('month', now() AT TIME ZONE 'UTC') - ${STATS_MONTHS - 1}::int * interval '1 month',
        date_trunc('month', now() AT TIME ZONE 'UTC'),
        interval '1 month'
      ) AS month
    )
    SELECT to_char(month, 'YYYY-MM') AS month,
      (SELECT count(*)::int FROM "Enrollment"
        WHERE date_trunc('month', "createdAt" AT TIME ZONE 'UTC') = month) AS enrollments,
      (SELECT count(*)::int FROM "AssessmentAttempt"
        WHERE date_trunc('month', "completedAt" AT TIME ZONE 'UTC') = month) AS assessments
    FROM months ORDER BY month`,

  listCohortSeats: () => db.$queryRaw<
    { id: string; courseTitle: string; startsOn: Date; approved: number; capacity: number }[]
  >`
    SELECT h."id", c."title" AS "courseTitle", h."startsOn", h."capacity",
      (SELECT count(*)::int FROM "CohortApplication" a
        WHERE a."cohortId" = h."id" AND a."status" = 'APPROVED') AS approved
    FROM "Cohort" h JOIN "Course" c ON c."id" = h."courseId"
    WHERE h."status" <> 'CANCELLED' AND h."capacity" IS NOT NULL
      AND h."startsOn" + h."weeks" * 7 > ${toDay(today())}::date
    ORDER BY h."startsOn", h."id" LIMIT 6`,

  async countMentorUse() {
    const [day, recent, students] = await Promise.all([
      db.mentorUsage.aggregate({ where: { day: today() }, _sum: { questions: true } }),
      db.mentorUsage.aggregate({
        where: { day: { gte: recently() } },
        _sum: { questions: true, inputTokens: true, outputTokens: true },
      }),
      db.user.count({
        where: { mentorUsage: { some: { day: { gte: recently() }, questions: { gt: 0 } } } },
      }),
    ]);
    return {
      questionsToday: day._sum.questions ?? 0,
      questions: recent._sum.questions ?? 0,
      inputTokens: recent._sum.inputTokens ?? 0,
      outputTokens: recent._sum.outputTokens ?? 0,
      students,
    };
  },

  countCareerPaths: () => db.careerPath.count(),

  async findReadingRoom() {
    const [pick, notes, openReports] = await Promise.all([
      db.bookPick.findFirst({
        where: { month: { lte: new Date() }, book: { status: 'PUBLISHED' } },
        select: { book: { select: { title: true } } },
        orderBy: { month: 'desc' },
      }),
      db.post.count({ where: { bookId: { not: null }, hiddenAt: null } }),
      db.report.count({ where: { status: 'OPEN' } }),
    ]);
    return { bookTitle: pick?.book.title ?? null, notes, openReports };
  },

  async countDemo() {
    const [courses, events, jobs] = await Promise.all([
      db.course.count({ where: { isDemo: true } }),
      db.event.count({ where: { isDemo: true } }),
      db.job.count({ where: { isDemo: true } }),
    ]);
    return { courses, events, jobs };
  },
});

export type StatsRepository = ReturnType<typeof createStatsRepository>;
