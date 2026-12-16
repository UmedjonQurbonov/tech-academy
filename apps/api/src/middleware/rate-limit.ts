import { createHash } from 'node:crypto';
import type { Request, RequestHandler } from 'express';
import type { Store } from 'express-rate-limit';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../lib/errors.ts';
import type { KeepAlive } from '../lib/keep-alive.ts';
import type { Db } from '../lib/prisma.ts';
import { currentUser } from './auth.ts';

interface LimitOptions {
  /** Separates the counters of this limit from the others. */
  name: string;
  windowMinutes: number;
  limit: number;
  /** Counts requests per IP and submitted email rather than per IP alone. */
  perEmail?: boolean;
  onlyFailures?: boolean;
  /** Counts per signed-in user, because a whole class may share one IP. Use after requireAuth. */
  perUser?: boolean;
}

export type CreateRateLimit = (options: LimitOptions) => RequestHandler;

interface LimiterDeps {
  db: Db;
  keepAlive: KeepAlive;
  /** Keeps the counters of one app apart from another's on the same database. Tests need it. */
  scope?: string;
}

function ipAndEmail(req: Request): string {
  const body: unknown = req.body;
  const email =
    typeof body === 'object' && body !== null && 'email' in body && typeof body.email === 'string'
      ? body.email.trim().toLowerCase().slice(0, 254)
      : '';
  return `${ipKeyGenerator(req.ip ?? '')}|${email}`;
}

/** Counters live in the database, so they hold for any number of API instances. */
function createStore({ db, keepAlive }: LimiterDeps, prefix: string, windowMs: number): Store {
  const hash = (key: string) => createHash('sha256').update(`${prefix}|${key}`).digest('hex');
  return {
    prefix,
    async increment(key) {
      const [row] = await db.$queryRaw<{ hits: number; resetsAt: Date }[]>`
        INSERT INTO "RateLimit" AS r ("key", "hits", "resetsAt")
        VALUES (${hash(key)}, 1, now() + ${windowMs}::int * interval '1 millisecond')
        ON CONFLICT ("key") DO UPDATE SET
          "hits" = CASE WHEN r."resetsAt" <= now() THEN 1 ELSE r."hits" + 1 END,
          "resetsAt" = CASE WHEN r."resetsAt" <= now() THEN EXCLUDED."resetsAt" ELSE r."resetsAt" END
        RETURNING "hits", "resetsAt"`;
      if (!row) throw new Error('The rate limit was not counted.');
      return { totalHits: row.hits, resetTime: row.resetsAt };
    },
    /** Runs after the response, when an attempt turns out to be a success. */
    async decrement(key) {
      const work = db.rateLimit.updateMany({
        where: { key: hash(key), hits: { gt: 0 } },
        data: { hits: { decrement: 1 } },
      });
      keepAlive(work);
      await work;
    },
    async resetKey(key) {
      await db.rateLimit.deleteMany({ where: { key: hash(key) } });
    },
  };
}

export const createRateLimiter =
  (deps: LimiterDeps): CreateRateLimit =>
  ({ name, windowMinutes, limit, perEmail, onlyFailures, perUser }) => {
    const windowMs = windowMinutes * 60_000;
    return rateLimit({
      windowMs,
      limit,
      store: createStore(deps, `${deps.scope ?? ''}${name}`, windowMs),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      skipSuccessfulRequests: onlyFailures ?? false,
      ...(perEmail && { keyGenerator: ipAndEmail }),
      ...(perUser && { keyGenerator: (_req, res) => currentUser(res).id }),
      handler: (_req, _res, next) => {
        const message = 'Too many attempts. Wait a few minutes and try again.';
        next(new AppError(429, 'RATE_LIMITED', message));
      },
    });
  };

export const deleteOldRateLimits = (db: Db) =>
  db.rateLimit.deleteMany({ where: { resetsAt: { lt: new Date() } } });
