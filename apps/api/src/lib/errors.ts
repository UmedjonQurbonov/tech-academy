import type { ErrorCode } from '@wta/shared';

/** An expected failure whose message is safe to show to the client. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const unauthenticated = () => new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');

export const forbidden = () =>
  new AppError(403, 'FORBIDDEN', 'You do not have permission to do this.');

export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);

export const notFound = (what: string) => new AppError(404, 'NOT_FOUND', `${what} not found.`);

/** For what a schema cannot check, such as an id that must exist. */
export const invalid = (field: string, message: string) =>
  new AppError(400, 'VALIDATION_ERROR', message, { [field]: message });
