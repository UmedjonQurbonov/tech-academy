import type { UserRole } from '@wta/shared';
import supertest from 'supertest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/config/env.ts';
import { createLogger } from '../src/lib/logger.ts';
import type { Mail } from '../src/lib/mailer.ts';
import { createPrisma } from '../src/lib/prisma.ts';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://wta:wta_local_only@127.0.0.1:5435/wta_api_test';

export const ORIGIN = 'http://localhost:5173';
export const PASSWORD = 'correct-horse-battery';

/** A complete app on a real database. Only outgoing mail is captured instead of sent. */
export function createTestApp(overrides: NodeJS.ProcessEnv = {}, webDist?: string) {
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
