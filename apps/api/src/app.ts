import { randomUUID } from 'node:crypto';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env.ts';
import type { Logger } from './lib/logger.ts';
import type { Mailer } from './lib/mailer.ts';
import type { Db } from './lib/prisma.ts';
import { loadSession } from './middleware/auth.ts';
import { handleError, handleNotFound } from './middleware/error-handler.ts';
import { requireSameOrigin } from './middleware/origin.ts';
import { createAuthRepository } from './modules/auth/auth.repository.ts';
import { createAuthRoutes } from './modules/auth/auth.routes.ts';
import { createAuthService } from './modules/auth/auth.service.ts';
import { createSessionCookie } from './modules/auth/session-cookie.ts';
import { createUsersRepository } from './modules/users/users.repository.ts';
import { createAdminUserRoutes, createMeRoutes } from './modules/users/users.routes.ts';
import { createUsersService } from './modules/users/users.service.ts';

export interface AppDeps {
  env: Env;
  db: Db;
  mailer: Mailer;
  logger: Logger;
  /** Folder with the built website. In development Vite serves it instead. */
  webDist?: string;
}

export function createApp({ env, db, mailer, logger, webDist }: AppDeps) {
  const cookie = createSessionCookie(env);
  const auth = createAuthService({
    repository: createAuthRepository(db),
    mailer,
    webOrigin: env.WEB_ORIGIN,
    sessionTtlDays: env.SESSION_TTL_DAYS,
  });
  const users = createUsersService(createUsersRepository(db));

  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(
    pinoHttp({
      logger,
      genReqId: (_req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      // An allowlist: headers carry cookies, and bodies carry passwords.
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
    }),
    helmet(),
  );

  const api = express.Router();
  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  api.get('/health', async (_req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: 'ok' });
  });
  api.use(
    requireSameOrigin(env.WEB_ORIGIN),
    express.json({ limit: '100kb' }),
    cookieParser(),
    loadSession(auth, cookie),
  );
  api.use('/auth', createAuthRoutes(auth, cookie));
  api.use('/me', createMeRoutes(users));
  api.use('/admin/users', createAdminUserRoutes(users));
  app.use('/api/v1', api);
  app.use('/api', handleNotFound);

  if (webDist) {
    // Asset names contain a content hash; index.html does not and must be revalidated.
    app.use('/assets', express.static(`${webDist}/assets`, { immutable: true, maxAge: '1y' }));
    app.use('/assets', handleNotFound);
    app.use(express.static(webDist));
    app.get('/{*path}', (_req, res) => {
      res.sendFile('index.html', { root: webDist });
    });
  }

  app.use(handleError);
  return app;
}
