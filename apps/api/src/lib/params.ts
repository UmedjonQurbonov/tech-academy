import { z } from 'zod';
import { notFound } from './errors.ts';

const uuid = z.uuid();

/** A malformed id cannot match anything, so it is "not found" rather than a database error. */
export function idParam(value: unknown, what: string): string {
  const result = uuid.safeParse(value);
  if (!result.success) throw notFound(what);
  return result.data;
}
