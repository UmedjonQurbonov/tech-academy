import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../config/env.ts';

export function createSessionCookie(env: Env) {
  const secure = env.NODE_ENV === 'production';
  // The __Host- prefix makes browsers refuse the cookie unless it is Secure and host-only.
  const name = secure ? '__Host-wta_session' : 'wta_session';
  const options: CookieOptions = { httpOnly: true, secure, sameSite: 'lax', path: '/' };
  return {
    read(req: Request): string | undefined {
      const cookies = req.cookies as Record<string, unknown>;
      const value = cookies[name];
      return typeof value === 'string' && value !== '' ? value : undefined;
    },
    set(res: Response, token: string, expires: Date) {
      res.cookie(name, token, { ...options, expires });
    },
    clear(res: Response) {
      res.clearCookie(name, options);
    },
  };
}

export type SessionCookie = ReturnType<typeof createSessionCookie>;
