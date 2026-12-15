import { pino } from 'pino';
import type { Env } from '../config/env.ts';

export const createLogger = (env: Env) =>
  pino({
    level: env.LOG_LEVEL,
    ...(env.NODE_ENV === 'development' && {
      transport: { target: 'pino-pretty', options: { ignore: 'pid,hostname', singleLine: true } },
    }),
  });

export type Logger = ReturnType<typeof createLogger>;
