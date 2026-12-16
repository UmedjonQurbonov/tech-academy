/**
 * Fills reference data. Safe to repeat: existing rows are updated.
 *   npm run db:seed              career paths, and the first books if the library is empty
 *   npm run db:seed -- --demo    also sample courses, cohorts, events and jobs, labelled as demo.
 *                                In production only with DEMO_DATA=on
 *   npm run db:seed -- --remove-demo    deletes those samples and what people did with them
 */
import { fromWallTime } from '@wta/shared';
import { bookLists, books, firstPick } from '../prisma/seed/books.ts';
import { careerPaths } from '../prisma/seed/career-paths.ts';
import { demoCohorts } from '../prisma/seed/demo-cohorts.ts';
import { demoCourses } from '../prisma/seed/demo-courses.ts';
import { demoEvents } from '../prisma/seed/demo-events.ts';
import { demoJobs } from '../prisma/seed/demo-jobs.ts';
import { loadEnvFile } from '../src/config/load-env-file.ts';
import { today } from '../src/lib/day.ts';
import type { Db } from '../src/lib/prisma.ts';
import { createPrisma } from '../src/lib/prisma.ts';
import { createToken } from '../src/lib/tokens.ts';
import { hashPassword } from '../src/modules/auth/password.ts';

export async function seedCareerPaths(db: Db) {
  for (const [index, { slug, ...path }] of careerPaths.entries()) {
    const data = { ...path, position: index + 1 };
    await db.careerPath.upsert({ where: { slug }, create: { slug, ...data }, update: data });
  }
}

// Nobody can sign in as this teacher: the password is random and .invalid receives no mail.
const DEMO_TEACHER = 'demo-teacher@academy.invalid';

export async function seedDemoCourses(db: Db) {
  const email = DEMO_TEACHER;
  const profile = {
    displayName: 'Demo Teacher',
    headline: 'A sample teacher, not a real person',
    teacherBio:
      'Here students read who teaches the course, what she works on and how she likes to teach.',
  };
  const teacher = await db.user.upsert({
    where: { email },
    update: { profile: { update: profile } },
    create: {
      email,
      role: 'TEACHER',
      passwordHash: await hashPassword(createToken()),
      profile: { create: profile },
    },
  });

  for (const { path, modules, ...course } of demoCourses) {
    // Leave an existing demo course alone: someone may have edited it or be learning from it.
    if (await db.course.findUnique({ where: { slug: course.slug } })) continue;
    const lessons = modules.flatMap((module) => module.lessons);
    await db.course.create({
      data: {
        ...course,
        isDemo: true,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        lessonCount: lessons.length,
        durationMinutes: lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0),
        careerPath: { connect: { slug: path } },
        teacher: { connect: { id: teacher.id } },
        modules: {
          create: modules.map((module, moduleIndex) => ({
            title: module.title,
            position: moduleIndex + 1,
            lessons: {
              create: module.lessons.map((lesson, i) => ({ ...lesson, position: i + 1 })),
            },
          })),
        },
      },
    });
  }
}

const DAY_MS = 86_400_000;

export async function seedDemoCohorts(db: Db) {
  for (const { course, inDays, ...cohort } of demoCohorts) {
    const { id: courseId } = await db.course.findUniqueOrThrow({ where: { slug: course } });
    const ahead = { courseId, status: { not: 'CANCELLED' }, startsOn: { gte: today() } } as const;
    if ((await db.cohort.count({ where: ahead })) > 0) continue;
    const startsOn = new Date(today().getTime() + inDays * DAY_MS);
    await db.cohort.create({ data: { ...cohort, courseId, startsOn, status: 'OPEN' } });
  }
}

export async function seedDemoEvents(db: Db) {
  for (const { inDays, time, minutes, ...sample } of demoEvents) {
    const { book, ...event } = { book: undefined, ...sample };
    const existing = await db.event.findUnique({ where: { slug: event.slug } });
    // Leave it alone while it is ahead, and plan it anew once it is over.
    if (existing && existing.endsAt > new Date()) continue;
    const day = new Date(Date.now() + inDays * DAY_MS).toISOString().slice(0, 10);
    const startsAt = fromWallTime(`${day}T${time}`, event.timeZone);
    if (!startsAt) throw new Error(`Demo event ${event.slug} has no valid start.`);
    const times = { startsAt, endsAt: new Date(startsAt.getTime() + minutes * 60_000) };
    if (existing) await db.event.update({ where: { id: existing.id }, data: times });
    else {
      const found = book && (await db.book.findUnique({ where: { slug: book } }));
      const bookId = found ? found.id : null;
      await db.event.create({
        data: { ...event, ...times, bookId, isDemo: true, status: 'PUBLISHED' },
      });
    }
  }
}

/** Only into an empty library, so that the changes of moderators are never undone. */
export async function seedBooks(db: Db) {
  if ((await db.book.count()) > 0) return;
  const ids = new Map<string, string>();
  for (const book of books) {
    const { id } = await db.book.create({ data: { ...book, status: 'PUBLISHED' } });
    ids.set(book.slug, id);
  }
  const idOf = (slug: string) => ids.get(slug) ?? '';
  for (const { books: slugs, ...list } of bookLists) {
    const items = slugs.map((slug, position) => ({ bookId: idOf(slug), position }));
    await db.bookList.create({ data: { ...list, items: { create: items } } });
  }
  const month = new Date(`${new Date().toISOString().slice(0, 7)}-01`);
  await db.bookPick.create({ data: { month, bookId: idOf(firstPick) } });
}

export async function seedDemoJobs(db: Db) {
  for (const { path, ...job } of demoJobs) {
    if (await db.job.findUnique({ where: { slug: job.slug } })) continue;
    await db.job.create({
      data: {
        ...job,
        isDemo: true,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        careerPath: { connect: { slug: path } },
      },
    });
  }
}

/** Only this script sets `isDemo`, so nothing that staff created can be deleted here. */
export const removeDemo = (db: Db) =>
  db.$transaction([
    db.course.deleteMany({ where: { isDemo: true } }),
    db.event.deleteMany({ where: { isDemo: true } }),
    db.job.deleteMany({ where: { isDemo: true } }),
    // Stays if an administrator gave this teacher a real course.
    db.user.deleteMany({ where: { email: DEMO_TEACHER, taughtCourses: { none: {} } } }),
  ]);

async function main() {
  loadEnvFile();
  const demo = process.argv.includes('--demo');
  if (demo && process.env.NODE_ENV === 'production' && process.env.DEMO_DATA !== 'on') {
    throw new Error('Demo data in production needs DEMO_DATA=on.');
  }
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set.');
  const db = createPrisma(process.env.DATABASE_URL);
  try {
    await seedCareerPaths(db);
    await seedBooks(db);
    if (process.argv.includes('--remove-demo')) {
      await removeDemo(db);
      console.log('Demo data is deleted.');
    }
    if (demo) {
      await seedDemoCourses(db);
      await seedDemoCohorts(db);
      await seedDemoEvents(db);
      await seedDemoJobs(db);
    }
    console.log(
      demo ? 'Career paths, books and demo data are ready.' : 'Career paths and books are ready.',
    );
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.endsWith('seed.ts')) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
