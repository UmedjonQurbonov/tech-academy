import type { SessionUser, UserRole } from '@wta/shared';
import type { RequestHandler, Response } from 'express';
import { forbidden, unauthenticated } from '../lib/errors.ts';
import type { AuthService } from '../modules/auth/auth.service.ts';
import type { SessionCookie } from '../modules/auth/session-cookie.ts';

/** Resolves the session cookie on every request, so role changes and suspensions apply at once. */
export const loadSession =
  (auth: AuthService, cookie: SessionCookie): RequestHandler =>
  async (req, res, next) => {
    const token = cookie.read(req);
    if (token) res.locals.user = await auth.getSessionUser(token);
    next();
  };

/** The signed-in user. Throws rather than returning undefined if a route forgot its guard. */
export function currentUser(res: Response): SessionUser {
  const { user } = res.locals;
  if (!user) throw unauthenticated();
  return user;
}

export const requireAuth: RequestHandler = (_req, res, next) => {
  currentUser(res);
  next();
};

export const requireRole =
  (...roles: UserRole[]): RequestHandler =>
  (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) throw forbidden();
    next();
  };
