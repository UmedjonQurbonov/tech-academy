import { z } from './zod.ts';

export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'BAD_REQUEST',
  'UNAUTHENTICATED',
  'INVALID_CREDENTIALS',
  'INVALID_RESET_TOKEN',
  'ACCOUNT_SUSPENDED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'EMAIL_TAKEN',
  'RATE_LIMITED',
  'UNAVAILABLE',
  'INTERNAL_ERROR',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

/** The single error shape returned by every API endpoint. */
export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    /** Field path -> message, present for validation errors. */
    fields?: Record<string, string>;
    requestId: string;
  };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const searchSchema = z
  .string()
  .trim()
  .max(100)
  .optional()
  .transform((value) => value || undefined);

/** An optional link. Other schemes, such as "javascript:", would be dangerous in an <a>. */
export const httpsUrlSchema = z
  .string()
  .trim()
  .max(300, 'Use at most 300 characters.')
  .refine((value) => value === '' || (URL.canParse(value) && /^https:\/\//i.test(value)), {
    message: 'Use a full link that starts with https://',
  });
