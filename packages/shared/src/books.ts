import { z } from './zod.ts';
import { paginationSchema, searchSchema } from './api.ts';
import type { EventCard } from './events.ts';

export const BOOK_CATEGORIES = [
  'PSYCHOLOGY',
  'FICTION',
  'CLASSICS',
  'PHILOSOPHY',
  'SCIENCE',
  'TECHNOLOGY',
  'ADVENTURE',
  'PERSONAL_DEVELOPMENT',
] as const;
export type BookCategory = (typeof BOOK_CATEGORIES)[number];

/** Colours of the covers that the site draws itself. */
export const BOOK_COVERS = ['INK', 'LILAC', 'SAND', 'PLUM', 'DUSK', 'BERRY'] as const;
export type BookCover = (typeof BOOK_COVERS)[number];

export const BOOK_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export type BookStatus = (typeof BOOK_STATUSES)[number];

export const bookListQuerySchema = paginationSchema.extend({
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  search: searchSchema,
  category: z.enum(BOOK_CATEGORIES).optional(),
  /** The slug of a reading list. */
  list: z.string().max(100).optional(),
});
export type BookListQuery = z.infer<typeof bookListQuerySchema>;

const nameSchema = (max: number) =>
  z.string().trim().min(2, 'Use at least 2 characters.').max(max, `Use at most ${max} characters.`);

const summarySchema = (what: string) =>
  z
    .string()
    .trim()
    .min(10, `Describe the ${what} in at least 10 characters.`)
    .max(240, 'Use at most 240 characters.');

export const bookInputSchema = z.object({
  title: nameSchema(120),
  author: nameSchema(120),
  category: z.enum(BOOK_CATEGORIES, 'Choose a category.'),
  cover: z.enum(BOOK_COVERS, 'Choose a cover.'),
  summary: summarySchema('book'),
  // A draft may leave these empty. Publishing requires the description.
  description: z.string().trim().max(10_000, 'Use at most 10,000 characters.'),
  aboutAuthor: z.string().trim().max(600, 'Use at most 600 characters.'),
  topics: z
    .array(z.string().trim().min(1).max(240, 'Keep each question under 240 characters.'))
    .max(10, 'List at most 10 questions.'),
  chapters: z
    .number('Enter a number.')
    .int('Use a whole number.')
    .min(1, 'Enter at least 1.')
    .max(300, 'Enter at most 300.'),
});
export type BookInput = z.infer<typeof bookInputSchema>;

export const bookStatusSchema = z.object({ status: z.enum(['PUBLISHED', 'ARCHIVED']) });

export const readingInputSchema = z.object({
  chapter: z.number('Enter a number.').int('Use a whole number.').min(0).max(300),
});
export type ReadingInput = z.infer<typeof readingInputSchema>;

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Choose a month.');

export const bookPickSchema = z.object({
  /** "2026-12". */
  month: monthSchema,
  bookId: z.uuid('Choose a book.'),
});
export type BookPickInput = z.infer<typeof bookPickSchema>;
export const monthParamSchema = monthSchema;

export const bookCollectionInputSchema = z.object({
  title: nameSchema(80),
  summary: summarySchema('list'),
  /** In the order of reading. */
  bookIds: z
    .array(z.uuid())
    .max(50, 'Choose at most 50 books.')
    .refine((ids) => new Set(ids).size === ids.length, 'Each book can be in the list only once.'),
});
export type BookCollectionInput = z.infer<typeof bookCollectionInputSchema>;

export interface BookCard {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: BookCategory;
  cover: BookCover;
  summary: string;
  chapters: number;
}

export interface BookCollectionCard {
  id: string;
  slug: string;
  title: string;
  summary: string;
  /** Published books only. */
  bookCount: number;
}

export interface BookPick {
  month: string;
  book: BookCard;
}

/** How far the signed-in reader is. */
export interface Reading {
  chapter: number;
  finishedAt: string | null;
}

export interface ReadingRoom {
  pick: BookPick | null;
  /** The next event about a book. */
  salon: EventCard | null;
  collections: BookCollectionCard[];
}

export interface BookDetail extends BookCard {
  description: string;
  aboutAuthor: string;
  topics: string[];
  isPick: boolean;
  salon: EventCard | null;
  collections: BookCollectionCard[];
  noteCount: number;
  reading: Reading | null;
}

export interface MyReading extends Reading {
  book: BookCard;
}

export const managedBookQuerySchema = paginationSchema.extend({
  search: searchSchema,
  status: z.enum(BOOK_STATUSES).optional(),
});
export type ManagedBookQuery = z.infer<typeof managedBookQuerySchema>;

export interface ManagedBook extends BookInput {
  id: string;
  slug: string;
  status: BookStatus;
  readerCount: number;
  noteCount: number;
}
export type ManagedBookListItem = Pick<
  ManagedBook,
  'id' | 'title' | 'author' | 'category' | 'status' | 'readerCount' | 'noteCount'
>;

export interface ManagedCollection extends BookCollectionInput {
  id: string;
  slug: string;
}
