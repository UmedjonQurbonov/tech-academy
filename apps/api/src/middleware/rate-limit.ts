import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../lib/errors.ts';
import { currentUser } from './auth.ts';

interface LimitOptions {
  windowMinutes: number;
  limit: number;
  /** Counts requests per IP and submitted email rather than per IP alone. */
  perEmail?: boolean;
  onlyFailures?: boolean;
  /** Counts per signed-in user, because a whole class may share one IP. Use after requireAuth. */
  perUser?: boolean;
}

function ipAndEmail(req: Request): string {
  const body: unknown = req.body;
  const email =
    typeof body === 'object' && body !== null && 'email' in body && typeof body.email === 'string'
      ? body.email.trim().toLowerCase().slice(0, 254)
      : '';
  return `${ipKeyGenerator(req.ip ?? '')}|${email}`;
}

/** Counters live in memory, which is correct for a single API instance (see docs/architecture.md). */
export const createRateLimit = ({
  windowMinutes,
  limit,
  perEmail,
  onlyFailures,
  perUser,
}: LimitOptions) =>
  rateLimit({
    windowMs: windowMinutes * 60_000,
    limit,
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
