import { randomUUID } from 'node:crypto';
import express from 'express';
import supertest from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { handleError } from '../src/middleware/error-handler.ts';
import { createRateLimiter } from '../src/middleware/rate-limit.ts';
import { createTestApp, dayIn } from './helpers.ts';

const CRON_SECRET = 'a-secret-for-the-tests';
const t = createTestApp({ CRON_SECRET });
afterAll(() => t.db.$disconnect());

describe('rate limits', () => {
  /** A small app of its own, like one of several instances of the API. */
  const instance = (scope: string, onlyFailures = false) => {
    const limit = createRateLimiter({ db: t.db, keepAlive: () => undefined, scope });
    const app = express();
    app.get('/', limit({ name: 'x', windowMinutes: 1, limit: 2, onlyFailures }), (_req, res) => {
      res.end();
    });
    app.use(handleError);
    return supertest(app);
  };

  it('are shared by all instances and end with their window', async () => {
    const scope = randomUUID();
    const [first, second] = [instance(scope), instance(scope)];
    await first.get('/').expect(200);
    await second.get('/').expect(200);
    await first.get('/').expect(429);
    await second.get('/').expect(429);
    await instance(randomUUID()).get('/').expect(200);

    await t.db.rateLimit.updateMany({ data: { resetsAt: new Date(Date.now() - 1000) } });
    await first.get('/').expect(200);
  });

  it('can count failures only', async () => {
    const app = instance(randomUUID(), true);
    for (let i = 0; i < 5; i++) {
      await app.get('/').expect(200);
      await expect.poll(() => t.db.rateLimit.count({ where: { hits: 0 } })).toBeGreaterThan(0);
    }
  });

  it('store neither addresses nor emails', async () => {
    await t.agent().post('/api/v1/auth/forgot-password').send({ email: 'a@example.com' });
    for (const { key } of await t.db.rateLimit.findMany()) expect(key).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('GET /cron', () => {
  const call = (authorization = `Bearer ${CRON_SECRET}`, app = t.app) =>
    supertest(app).get('/api/v1/cron').set('Authorization', authorization);

  it('needs the secret, and does not exist without one', async () => {
    await supertest(t.app).get('/api/v1/cron').expect(401);
    await call('Bearer wrong').expect(401);
    const without = createTestApp();
    await call('Bearer undefined', without.app).expect(404);
    await without.db.$disconnect();
  });

  it('cleans up, and may run twice', async () => {
    await t.db.rateLimit.create({
      data: { key: 'old'.padEnd(64, '0'), hits: 1, resetsAt: new Date(dayIn(-1)) },
    });
    await call().expect(200, { status: 'ok' });
    await call().expect(200);
    expect(await t.db.rateLimit.count({ where: { key: { startsWith: 'old' } } })).toBe(0);
  });
});
