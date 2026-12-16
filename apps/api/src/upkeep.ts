import type { Logger } from './lib/logger.ts';
import type { Db } from './lib/prisma.ts';
import { deleteOldRateLimits } from './middleware/rate-limit.ts';
import { createMentorRepository } from './modules/mentor/mentor.repository.ts';
import { createNotificationsRepository } from './modules/notifications/notifications.repository.ts';

/**
 * Work that no request asks for. A server runs it every hour, Vercel calls GET /api/v1/cron once a
 * day. Running it twice does no harm. Answers whether all of it succeeded.
 */
export function createUpkeep(db: Db, logger: Logger) {
  const mentor = createMentorRepository(db);
  const notifications = createNotificationsRepository(db);
  const jobs: Record<string, () => Promise<unknown>> = {
    // Students choose how long Aira's conversations are kept, so expired ones really go.
    'delete expired conversations': async () => mentor.deleteExpired(),
    'delete old notifications': async () => notifications.deleteOld(),
    'remind people of events': () => notifications.remindOfEvents(),
    'delete old rate limits': async () => deleteOldRateLimits(db),
  };
  return async (): Promise<boolean> => {
    let isDone = true;
    for (const [name, job] of Object.entries(jobs)) {
      await job().catch((err: unknown) => {
        isDone = false;
        logger.error({ err }, `Could not ${name}`);
      });
    }
    return isDone;
  };
}
