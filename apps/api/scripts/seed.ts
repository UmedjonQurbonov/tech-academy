/**
 * Fills reference data. Safe to repeat: existing rows are updated, nothing is deleted.
 *   npm run db:seed              career paths
 *   npm run db:seed -- --demo    also sample courses, labelled as demo (never in production)
 */
import { careerPaths } from '../prisma/seed/career-paths.ts';
import { demoCourses } from '../prisma/seed/demo-courses.ts';
import { loadEnvFile } from '../src/config/load-env-file.ts';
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

export async function seedDemoCourses(db: Db) {
  // Nobody can sign in as this teacher: the password is random and .invalid receives no mail.
  const email = 'demo-teacher@academy.invalid';
  const teacher = await db.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      role: 'TEACHER',
      passwordHash: await hashPassword(createToken()),
      profile: { create: { displayName: 'Demo Teacher' } },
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

async function main() {
  loadEnvFile();
  const demo = process.argv.includes('--demo');
  if (demo && process.env.NODE_ENV === 'production') {
    throw new Error('Demo courses are not for production.');
  }
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set.');
  const db = createPrisma(process.env.DATABASE_URL);
  try {
    await seedCareerPaths(db);
    if (demo) await seedDemoCourses(db);
    console.log(demo ? 'Career paths and demo courses are ready.' : 'Career paths are ready.');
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
