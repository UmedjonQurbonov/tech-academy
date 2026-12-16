import { randomUUID } from 'node:crypto';
import type { UserRole } from '@wta/shared';
import supertest from 'supertest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/config/env.ts';
import { createLogger } from '../src/lib/logger.ts';
import type { Mail } from '../src/lib/mailer.ts';
import { createPrisma } from '../src/lib/prisma.ts';
import type { AskModel } from '../src/modules/mentor/mentor.model.ts';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://wta:wta_local_only@127.0.0.1:5435/wta_api_test';

export const ORIGIN = 'http://localhost:5173';
export const PASSWORD = 'correct-horse-battery';

/** A complete app on a real database. Only outgoing mail is captured instead of sent. */
export function createTestApp(overrides: NodeJS.ProcessEnv = {}, webDist?: string, ask?: AskModel) {
  const env = parseEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    WEB_ORIGIN: ORIGIN,
    DATABASE_URL: TEST_DATABASE_URL,
    SMTP_HOST: 'unused',
    SMTP_PORT: '25',
    MAIL_FROM: 'test@localhost',
    ...overrides,
  });
  const db = createPrisma(TEST_DATABASE_URL);
  const mails: Mail[] = [];
  const app = createApp({
    env,
    db,
    logger: createLogger(env),
    webDist,
    // Every app of a test starts with empty counters.
    limitScope: `${randomUUID()}|`,
    ask,
    mailer: {
      send: (mail) => {
        mails.push(mail);
        return Promise.resolve();
      },
    },
  });
  return {
    app,
    db,
    mails,
    /** A browser-like client that keeps cookies. */
    agent: () => supertest.agent(app).set('Origin', ORIGIN),
  };
}

let counter = 0;
export const uniqueEmail = () => `user${++counter}-${Date.now()}@example.com`;

export async function signInAs(t: ReturnType<typeof createTestApp>, role: UserRole) {
  const email = uniqueEmail();
  const agent = t.agent();
  const { body } = await agent
    .post('/api/v1/auth/register')
    .send({ displayName: 'Test User', email, password: PASSWORD })
    .expect(201);
  await t.db.user.update({ where: { email }, data: { role } });
  return { agent, email, id: body.user.id as string };
}

const DAY_MS = 86_400_000;

/** A calendar day relative to today, "2026-03-29". */
export const dayIn = (days: number) =>
  new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);

/** A published course of this teacher with one lesson whose task students hand in. */
export async function publishCourse(t: ReturnType<typeof createTestApp>, teacherId: string) {
  const course = await t.db.course.create({
    data: {
      slug: `course-${++counter}-${Date.now()}`,
      title: 'Grids and Type',
      summary: 'A short summary of the course.',
      description: 'About the course.',
      outcomes: ['Know something new'],
      level: 'BEGINNER',
      format: 'READING',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      lessonCount: 1,
      durationMinutes: 10,
      careerPath: { connect: { slug: 'ux-ui-design' } },
      teacher: { connect: { id: teacherId } },
      modules: {
        create: {
          title: 'Module A',
          position: 1,
          lessons: {
            create: {
              title: 'Lesson One',
              content: 'Lesson text',
              task: 'Draw a grid.',
              isAssignment: true,
              dueWeek: 2,
              materials: [{ title: 'Guide', url: 'https://example.com/guide.pdf' }],
              durationMinutes: 10,
              position: 1,
            },
          },
        },
      },
    },
    select: { id: true, slug: true, modules: { select: { lessons: { select: { id: true } } } } },
  });
  return { id: course.id, slug: course.slug, lessonId: course.modules[0]?.lessons[0]?.id ?? '' };
}
