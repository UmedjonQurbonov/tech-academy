import type { BookCard } from './books.ts';
import type { CourseCard } from './courses.ts';
import type { JobCard } from './jobs.ts';

export const BOOKMARK_KINDS = ['courses', 'jobs', 'books'] as const;
export type BookmarkKind = (typeof BOOKMARK_KINDS)[number];

/** Last saved first. */
export interface Bookmarks {
  courses: CourseCard[];
  jobs: JobCard[];
  books: BookCard[];
}
