/** The API as a Vercel Function. `server.ts` is the same app as an ordinary server. */
import { fileURLToPath } from 'node:url';
import { attachDatabasePool, waitUntil } from '@vercel/functions';
import { Pool } from 'pg';
import { createApp } from './app.ts';
import { parseEnv } from './config/env.ts';
import { createLogger } from './lib/logger.ts';
import { createSmtpMailer } from './lib/mailer.ts';
import { createPrisma } from './lib/prisma.ts';
import { createClaudeModel } from './modules/mentor/mentor.model.ts';

const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
const host =
  VERCEL_ENV === 'production' ? VERCEL_PROJECT_PRODUCTION_URL : (VERCEL_BRANCH_URL ?? VERCEL_URL);

const env = parseEnv({
  ...process.env,
  NODE_ENV: 'production',
  // Vercel replaces X-Forwarded-For, so the address in it can be trusted.
  TRUST_PROXY: '1',
  WEB_ORIGIN: process.env.WEB_ORIGIN || (host && `https://${host}`),
});
const logger = createLogger(env);

// Many instances share one database. Idle connections close before an instance is suspended.
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 10_000,
});
attachDatabasePool(pool);

export default createApp({
  env,
  db: createPrisma(pool),
  mailer: createSmtpMailer(env),
  logger,
  ask: env.ANTHROPIC_API_KEY ? createClaudeModel(env.ANTHROPIC_API_KEY, logger) : undefined,
  // Holds index.html alone (scripts/vercel-build.mjs). The CDN serves the other files.
  webDist: fileURLToPath(new URL('./site', import.meta.url)),
  keepAlive: waitUntil,
});
