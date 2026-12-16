import type { AcademyStats } from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { questions } from '../src/modules/assessment/questionnaire.ts';
import { createTestApp, dayIn, publishCourse, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp({ AIRA_DAILY_MESSAGES: '7', AIRA_DAILY_TOTAL: '70' });
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
const URL = '/api/v1/admin/stats';
const DAY_MS = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);
const monthOf = (date: Date) => date.toISOString().slice(0, 7);

const read = async ({ agent }: User) => (await agent.get(URL).expect(200)).body as AcademyStats;

/** Records of every kind, some of which must not be counted. */
async function fillAcademy() {
  const { db } = t;
  const teacher = await signInAs(t, 'TEACHER');
  const people = [
    await signInAs(t, 'STUDENT'),
    await signInAs(t, 'STUDENT'),
    await signInAs(t, 'STUDENT'),
  ] as const;
  const [a, b, c] = people;
  await db.user.update({ where: { id: c.id }, data: { createdAt: daysAgo(200) } });

  const course = await publishCourse(t, teacher.id);
  const enroll = (userId: string, days: number) =>
    db.enrollment.create({
      data: {
        userId,
        courseId: course.id,
        createdAt: daysAgo(days),
        lastActivityAt: daysAgo(days),
      },
    });
  await enroll(a.id, 1);
  await enroll(b.id, 70);
  await enroll(c.id, 300);

  const cohort = (startsIn: number, status: 'OPEN' | 'CANCELLED', capacity: number | null) => ({
    ...{ courseId: course.id, status, capacity, weeks: 2, weeklyHours: 5 },
    startsOn: new Date(dayIn(startsIn)),
    language: 'ENGLISH' as const,
  });
  const apply = (user: User, status: 'PENDING' | 'APPROVED') => ({
    ...{ userId: user.id, message: 'Please.', status },
  });
  await db.cohort.create({
    data: {
      ...cohort(-13, 'OPEN', 10),
      applications: { create: [apply(a, 'APPROVED'), apply(b, 'PENDING')] },
    },
  });
  await db.cohort.create({ data: cohort(-14, 'OPEN', 10) });
  await db.cohort.create({ data: cohort(5, 'OPEN', null) });
  await db.cohort.create({
    data: { ...cohort(-1, 'CANCELLED', 10), applications: { create: apply(c, 'PENDING') } },
  });

  const attempt = (user: User, days: number | null) =>
    db.assessmentAttempt.create({
      data: { userId: user.id, completedAt: days === null ? null : daysAgo(days) },
    });
  await attempt(a, 0);
  await attempt(a, 40);
  await attempt(b, 400);
  await attempt(c, null);

  const book = await db.book.create({
    data: {
      slug: `book-${a.id}`,
      title: 'A Book for Counting',
      author: 'Somebody',
      category: 'SCIENCE',
      cover: 'INK',
      summary: 'A summary.',
      topics: [],
      chapters: 5,
      status: 'PUBLISHED',
    },
  });
  await db.bookReading.create({ data: { userId: a.id, bookId: book.id } });
  const note = { authorId: a.id, bookId: book.id, body: 'A note.' };
  await db.post.create({ data: note });
  await db.post.create({ data: { ...note, authorId: b.id, hiddenAt: new Date() } });
  await db.post.create({ data: { authorId: c.id, topic: 'CAREER', title: 'Post', body: 'Text.' } });

  const event = (name: string, hours: number, status: 'PUBLISHED' | 'DRAFT') =>
    db.event.create({
      data: {
        ...{ slug: `${name}-${a.id}`, title: name, summary: 'Short.', type: 'WEBINAR', status },
        ...{ isOnline: true, timeZone: 'UTC', isDemo: true },
        startsAt: new Date(Date.now() + hours * 3_600_000),
        endsAt: new Date(Date.now() + (hours + 1) * 3_600_000),
      },
    });
  await event('past', -5, 'PUBLISHED');
  await event('first', 1, 'PUBLISHED');
  await event('second', 30, 'PUBLISHED');
  await event('draft', 0.5, 'DRAFT');

  const usage = (user: User, days: number, questionCount: number) =>
    db.mentorUsage.create({
      data: {
        userId: user.id,
        day: new Date(dayIn(-days)),
        questions: questionCount,
        inputTokens: questionCount * 100,
        outputTokens: questionCount * 10,
      },
    });
  await usage(a, 0, 3);
  await usage(b, 10, 2);
  await usage(c, 60, 9);
}

describe('figures for administrators', () => {
  it('are closed to everyone else', async () => {
    await t.agent().get(URL).expect(401);
    for (const role of ['STUDENT', 'TEACHER', 'MODERATOR'] as const) {
      await (await signInAs(t, role)).agent.get(URL).expect(403);
    }
  });

  /** Counts again from whole tables in plain code, so that a wrong query cannot agree with itself. */
  it('agree with the rows in the database', async () => {
    await fillAcademy();
    const stats = await read(await signInAs(t, 'ADMIN'));
    const { db } = t;
    const [users, enrollments, cohorts, applications, attempts] = await Promise.all([
      db.user.findMany(),
      db.enrollment.findMany(),
      db.cohort.findMany(),
      db.cohortApplication.findMany({ include: { cohort: true } }),
      db.assessmentAttempt.findMany(),
    ]);
    const [readings, posts, courses, events, usage, jobs, reports, paths] = await Promise.all([
      db.bookReading.findMany(),
      db.post.findMany(),
      db.course.findMany(),
      db.event.findMany(),
      db.mentorUsage.findMany(),
      db.job.findMany(),
      db.report.findMany(),
      db.careerPath.findMany(),
    ]);
    const recent = (date: Date) => date >= daysAgo(30);
    const distinct = (ids: string[]) => new Set(ids).size;
    const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

    expect(stats.users).toEqual({
      total: users.length,
      recent: users.filter(({ createdAt }) => recent(createdAt)).length,
    });
    const running = cohorts.filter(({ status, startsOn, weeks }) => {
      const days = (Date.parse(dayIn(0)) - startsOn.getTime()) / DAY_MS;
      return status !== 'CANCELLED' && days >= 0 && days < weeks * 7;
    });
    expect(stats.students).toEqual({
      active: distinct(
        enrollments.filter((row) => recent(row.lastActivityAt)).map((row) => row.userId),
      ),
      liveCohorts: running.length,
    });
    expect(stats.applications.pending).toBe(
      applications.filter((row) => row.status === 'PENDING' && row.cohort.status !== 'CANCELLED')
        .length,
    );
    expect(stats.assessments).toEqual({
      completed: attempts.filter(({ completedAt }) => completedAt).length,
      started: attempts.length,
    });
    const notes = posts.filter(({ bookId }) => bookId);
    expect(stats.readers).toBe(
      distinct([...readings.map((row) => row.userId), ...notes.map((row) => row.authorId)]),
    );
    expect(stats.courses).toEqual({
      published: courses.filter(({ status }) => status === 'PUBLISHED').length,
      enrollments: enrollments.length,
    });
    const upcoming = events
      .filter(({ status, startsAt }) => status === 'PUBLISHED' && startsAt > new Date())
      .sort((x, y) => x.startsAt.getTime() - y.startsAt.getTime());
    expect(stats.events.upcoming).toBe(upcoming.length);
    expect(stats.events.next?.id).toBe(upcoming[0]?.id);

    expect(stats.months).toHaveLength(6);
    expect(stats.months.at(-1)?.month).toBe(monthOf(new Date()));
    for (const { month, ...counts } of stats.months) {
      expect({ month, ...counts }).toEqual({
        month,
        enrollments: enrollments.filter((row) => monthOf(row.createdAt) === month).length,
        assessments: attempts.filter((row) => row.completedAt && monthOf(row.completedAt) === month)
          .length,
      });
    }

    const today = usage.filter(({ day }) => day.getTime() === Date.parse(dayIn(0)));
    const month = usage.filter(({ day }) => recent(day));
    expect(stats.mentor).toEqual({
      available: false,
      perStudent: 7,
      dailyTotal: 70,
      questionsToday: sum(today.map((row) => row.questions)),
      questions: sum(month.map((row) => row.questions)),
      students: distinct(month.filter((row) => row.questions > 0).map((row) => row.userId)),
      inputTokens: sum(month.map((row) => row.inputTokens)),
      outputTokens: sum(month.map((row) => row.outputTokens)),
    });
    expect(stats.questionBank).toEqual({ questions: questions.length, careerPaths: paths.length });
    expect(stats.readingRoom).toMatchObject({
      notes: notes.filter(({ hiddenAt }) => !hiddenAt).length,
      openReports: reports.filter(({ status }) => status === 'OPEN').length,
    });
    const demo = (rows: { isDemo: boolean }[]) => rows.filter(({ isDemo }) => isDemo).length;
    expect(stats.demo).toEqual({ courses: demo(courses), events: demo(events), jobs: demo(jobs) });
  });

  it('show the seats of cohorts that are not over, and who waits longest', async () => {
    await t.db.cohort.deleteMany();
    await fillAcademy();
    const { cohorts, applications } = await read(await signInAs(t, 'ADMIN'));
    expect(cohorts).toEqual([
      expect.objectContaining({
        courseTitle: 'Grids and Type',
        startsOn: dayIn(-13),
        approved: 1,
        capacity: 10,
      }),
    ]);
    expect(applications.waiting).toEqual([
      expect.objectContaining({ name: 'Test User', courseTitle: 'Grids and Type' }),
    ]);
  });
});
