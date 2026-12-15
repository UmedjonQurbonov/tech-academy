import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.ts';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF protection on top of SameSite=Lax cookies. Browsers send Origin with every state-changing
 * request, so a foreign one is rejected. Clients that send none (curl) carry no ambient cookies.
 */
export const requireSameOrigin =
  (allowedOrigin: string): RequestHandler =>
  (req, _res, next) => {
    const origin = req.get('origin');
    if (!SAFE_METHODS.has(req.method) && origin !== undefined && origin !== allowedOrigin) {
      throw new AppError(403, 'FORBIDDEN', 'This request came from an unexpected website.');
    }
    next();
  };
