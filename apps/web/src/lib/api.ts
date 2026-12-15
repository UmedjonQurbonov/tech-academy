import type { ApiErrorBody, ErrorCode } from '@wta/shared';

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode | 'NETWORK_ERROR',
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const isErrorBody = (body: unknown): body is ApiErrorBody =>
  typeof body === 'object' && body !== null && 'error' in body;

export async function api<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown } = {},
): Promise<T> {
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
    const text = await response.text();
    data = text ? JSON.parse(text) : undefined;
  } catch {
    // No connection, or a proxy answered with something other than the API's JSON.
    throw new ApiError('NETWORK_ERROR', 'We could not reach the academy. Try again in a moment.');
  }
  if (!response.ok) {
    if (isErrorBody(data)) {
      throw new ApiError(data.error.code, data.error.message, data.error.fields);
    }
    throw new ApiError('INTERNAL_ERROR', 'Something went wrong on our side. Try again.');
  }
  return data as T;
}

export const isNotFound = (error: unknown) =>
  error instanceof ApiError && error.code === 'NOT_FOUND';
