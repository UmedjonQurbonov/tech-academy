import type { SessionResponse } from '@wta/shared';
import {
  changePasswordSchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '@wta/shared';
import type { Response } from 'express';
import { Router } from 'express';
import { unauthenticated } from '../../lib/errors.ts';
import type { KeepAlive } from '../../lib/keep-alive.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { CreateRateLimit } from '../../middleware/rate-limit.ts';
import type { AuthService, NewSession } from './auth.service.ts';
import type { SessionCookie } from './session-cookie.ts';

interface AuthRoutesDeps {
  auth: AuthService;
  cookie: SessionCookie;
  limit: CreateRateLimit;
  keepAlive: KeepAlive;
}

export function createAuthRoutes({ auth, cookie, limit, keepAlive }: AuthRoutesDeps): Router {
  const router = Router();

  const registerLimit = limit({ name: 'register', windowMinutes: 60, limit: 20 });
  const loginIpLimit = limit({
    name: 'login-ip',
    windowMinutes: 15,
    limit: 50,
    onlyFailures: true,
  });
  const loginEmailLimit = limit({
    name: 'login-email',
    windowMinutes: 15,
    limit: 8,
    perEmail: true,
    onlyFailures: true,
  });
  const forgotIpLimit = limit({ name: 'forgot-ip', windowMinutes: 60, limit: 20 });
  const forgotEmailLimit = limit({
    name: 'forgot-email',
    windowMinutes: 60,
    limit: 4,
    perEmail: true,
  });
  const ownPasswordLimit = limit({
    name: 'own-password',
    windowMinutes: 15,
    limit: 8,
    perUser: true,
    onlyFailures: true,
  });
  const resetLimit = limit({ name: 'reset', windowMinutes: 60, limit: 20 });

  function sendSession(res: Response, status: number, session: NewSession) {
    cookie.set(res, session.token, session.expiresAt);
    const body: SessionResponse = { user: session.user };
    res.status(status).json(body);
  }

  router.get('/me', (_req, res) => {
    const body: SessionResponse = { user: res.locals.user ?? null };
    res.json(body);
  });

  router.post('/register', registerLimit, async (req, res) => {
    sendSession(res, 201, await auth.register(registerSchema.parse(req.body)));
  });

  router.post('/login', loginIpLimit, loginEmailLimit, async (req, res) => {
    sendSession(res, 200, await auth.login(loginSchema.parse(req.body)));
  });

  router.post('/logout', async (req, res) => {
    const token = cookie.read(req);
    if (token) await auth.logout(token);
    cookie.clear(res);
    res.status(204).end();
  });

  router.post('/change-password', requireAuth, ownPasswordLimit, async (req, res) => {
    const token = cookie.read(req);
    if (!token) throw unauthenticated();
    await auth.changePassword(currentUser(res), token, changePasswordSchema.parse(req.body));
    res.status(204).end();
  });

  router.post('/delete-account', requireAuth, ownPasswordLimit, async (req, res) => {
    const { currentPassword } = deleteAccountSchema.parse(req.body);
    await auth.deleteAccount(currentUser(res), currentPassword);
    cookie.clear(res);
    res.status(204).end();
  });

  router.post('/forgot-password', forgotIpLimit, forgotEmailLimit, (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    // Answer before doing the work: neither the response nor its timing reveals who is registered.
    res.status(202).json({});
    keepAlive(
      auth.sendPasswordReset(email).catch((error: unknown) => {
        req.log.error({ err: error }, 'Password reset email was not sent');
      }),
    );
  });

  router.post('/reset-password', resetLimit, async (req, res) => {
    await auth.resetPassword(resetPasswordSchema.parse(req.body));
    cookie.clear(res);
    res.status(204).end();
  });

  return router;
}
