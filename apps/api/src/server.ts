import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createApp } from './app.ts';
import { parseEnv } from './config/env.ts';
import { loadEnvFile } from './config/load-env-file.ts';
import { createLogger } from './lib/logger.ts';
import { createSmtpMailer } from './lib/mailer.ts';
import { createPrisma } from './lib/prisma.ts';
import { createClaudeModel } from './modules/mentor/mentor.model.ts';
import { createMentorRepository } from './modules/mentor/mentor.repository.ts';

loadEnvFile();
const env = parseEnv(process.env);
const logger = createLogger(env);
const db = createPrisma(env.DATABASE_URL);

const webDist = resolve('../web/dist');
const serveWeb = env.NODE_ENV === 'production';
if (serveWeb && !existsSync(webDist)) throw new Error(`Website build not found: ${webDist}`);

const app = createApp({
  env,
  db,
  mailer: createSmtpMailer(env),
  logger,
  ask: env.ANTHROPIC_API_KEY ? createClaudeModel(env.ANTHROPIC_API_KEY, logger) : undefined,
  webDist: serveWeb ? webDist : undefined,
});

const server = app.listen(env.API_PORT, (error) => {
  if (error) throw error;
  logger.info(`API listening on http://localhost:${env.API_PORT}/api/v1`);
});

/** Students choose how long Aira's conversations are kept, so expired ones really go. */
function cleanUp() {
  createMentorRepository(db)
    .deleteExpired()
    .catch((err: unknown) => logger.error({ err }, 'Could not delete expired conversations'));
}
cleanUp();
setInterval(cleanUp, 60 * 60_000).unref();

function shutdown() {
  server.close(() => {
    void db.$disconnect().then(() => process.exit(0));
  });
  // Do not let an idle keep-alive connection hold up a deploy.
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
