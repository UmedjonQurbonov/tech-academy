import type { ApiErrorBody, ErrorCode } from '@wta/shared';
import { translate } from '../i18n/index.ts';

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode | 'NETWORK_ERROR',
    /** In English, as the API sends it. */
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(translate(message));
    this.name = 'ApiError';
  }
}

const isErrorBody = (body: unknown): body is ApiErrorBody =>
  typeof body === 'object' && body !== null && 'error' in body;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

// No connection, or a proxy answered with something other than the API's JSON.
export const networkError = () =>
  new ApiError('NETWORK_ERROR', 'We could not reach the academy. Try again in a moment.');

/** The response of a successful request. Anything else is thrown as an `ApiError`. */
export async function request(path: string, options: RequestOptions = {}): Promise<Response> {
  const { method = 'GET', body } = options;
  let response: Response;
  let data: unknown;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      ...(body !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
    if (response.ok) return response;
    data = await response.json();
  } catch {
    throw networkError();
  }
  if (isErrorBody(data)) {
    throw new ApiError(data.error.code, data.error.message, data.error.fields);
  }
  throw new ApiError('INTERNAL_ERROR', 'Something went wrong on our side. Try again.');
}

export async function api<T>(path: string, options?: RequestOptions): Promise<T> {
  const response = await request(path, options);
  try {
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  } catch {
    throw networkError();
  }
}

export const isNotFound = (error: unknown) =>
  error instanceof ApiError && error.code === 'NOT_FOUND';
