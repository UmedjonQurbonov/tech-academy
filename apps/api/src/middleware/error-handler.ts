import type { ApiErrorBody } from '@wta/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError, notFound } from '../lib/errors.ts';

export const handleNotFound: RequestHandler = () => {
  throw notFound('Endpoint');
};

function toAppError(error: unknown): AppError | undefined {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join('.')] ??= issue.message;
    return new AppError(400, 'VALIDATION_ERROR', 'Check the highlighted fields.', fields);
  }
  // Errors raised by Express itself while reading the request (bad JSON, body too large, bad URL).
  if (error instanceof Error && 'status' in error) {
    const { status } = error;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return new AppError(status, 'BAD_REQUEST', 'The request could not be read.');
    }
  }
  return undefined;
}

export const handleError: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const known = toAppError(error);
  // Unexpected errors are logged in full and reported to the client without details.
  if (!known) req.log.error({ err: error as unknown }, 'Unhandled error');
  const { status, code, message, fields } =
    known ?? new AppError(500, 'INTERNAL_ERROR', 'Something went wrong on our side. Try again.');
  const requestId = res.get('X-Request-Id') ?? '';
  const body: ApiErrorBody = { error: { code, message, fields, requestId } };
  res.status(status).json(body);
};
