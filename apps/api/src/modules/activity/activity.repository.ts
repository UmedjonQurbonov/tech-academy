import type { ActivityItem } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';

const SHOWN = 6;

/** Reads what other modules have recorded. */
export const createActivityRepository = (db: Db) => ({
  async countStudyDays(userId: string): Promise<number> {
    const rows = await db.$queryRaw<{ days: number }[]>`
      SELECT count(DISTINCT (moment AT TIME ZONE 'UTC')::date)::int AS days FROM (
        SELECT p."completedAt" AS moment FROM "LessonProgress" p
          JOIN "Enrollment" e ON e."id" = p."enrollmentId" WHERE e."userId" = ${userId}::uuid
        UNION ALL
        SELECT s."submittedAt" FROM "Submission" s
          JOIN "Enrollment" e ON e."id" = s."enrollmentId" WHERE e."userId" = ${userId}::uuid
      ) study WHERE moment > now() - interval '30 days'`;
    return rows[0]?.days ?? 0;
  },

  async listRecent(userId: string): Promise<ActivityItem[]> {
    const lesson = {
      select: { id: true, title: true, module: { select: { courseId: true } } },
    } as const;
    const lessonLink = ({ id, module }: { id: string; module: { courseId: string } }) =>
      `/dashboard/courses/${module.courseId}/lessons/${id}`;

    const [lessons, works, attempts, books, posts, events] = await Promise.all([
      db.lessonProgress.findMany({
        where: { enrollment: { userId } },
        select: { completedAt: true, lesson },
        orderBy: { completedAt: 'desc' },
        take: SHOWN,
      }),
      db.submission.findMany({
        where: { enrollment: { userId } },
        select: { submittedAt: true, lesson },
        orderBy: { submittedAt: 'desc' },
        take: SHOWN,
      }),
      db.assessmentAttempt.findMany({
        where: { userId, completedAt: { not: null } },
        select: { id: true, completedAt: true },
        orderBy: { completedAt: 'desc' },
        take: SHOWN,
      }),
      db.bookReading.findMany({
        where: { userId, finishedAt: { not: null }, book: { status: 'PUBLISHED' } },
        select: { finishedAt: true, book: { select: { slug: true, title: true } } },
        orderBy: { finishedAt: 'desc' },
        take: SHOWN,
      }),
      db.post.findMany({
        where: {
          authorId: userId,
          hiddenAt: null,
          OR: [{ bookId: null }, { book: { status: 'PUBLISHED' } }],
        },
        select: { id: true, title: true, createdAt: true, book: { select: { title: true } } },
        orderBy: { createdAt: 'desc' },
        take: SHOWN,
      }),
      db.eventRegistration.findMany({
        where: { userId },
        select: { createdAt: true, event: { select: { slug: true, title: true } } },
        orderBy: { createdAt: 'desc' },
        take: SHOWN,
      }),
    ]);

    const items: (Omit<ActivityItem, 'at'> & { at: Date | null })[] = [
      ...lessons.map((row) => ({
        type: 'LESSON_COMPLETED' as const,
        subject: row.lesson.title,
        link: lessonLink(row.lesson),
        at: row.completedAt,
      })),
      ...works.map((row) => ({
        type: 'WORK_SUBMITTED' as const,
        subject: row.lesson.title,
        link: lessonLink(row.lesson),
        at: row.submittedAt,
      })),
      ...attempts.map((row) => ({
        type: 'ASSESSMENT_COMPLETED' as const,
        subject: '',
        link: `/dashboard/assessment/${row.id}`,
        at: row.completedAt,
      })),
      ...books.map((row) => ({
        type: 'BOOK_FINISHED' as const,
        subject: row.book.title,
        link: `/reading-room/${row.book.slug}`,
        at: row.finishedAt,
      })),
      ...posts.map((row) => ({
        type: row.book ? ('NOTE_WRITTEN' as const) : ('POST_WRITTEN' as const),
        subject: row.book?.title ?? row.title,
        link: `/community/posts/${row.id}`,
        at: row.createdAt,
      })),
      ...events.map((row) => ({
        type: 'EVENT_REGISTERED' as const,
        subject: row.event.title,
        link: `/events/${row.event.slug}`,
        at: row.createdAt,
      })),
    ];
    return items
      .flatMap(({ at, ...item }) => (at ? [{ ...item, at: at.toISOString() }] : []))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, SHOWN);
  },
});

export type ActivityRepository = ReturnType<typeof createActivityRepository>;
