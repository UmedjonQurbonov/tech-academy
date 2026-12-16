import type { BookmarkKind, Bookmarks } from '@wta/shared';
import { notFound } from '../../lib/errors.ts';
import { toCourseCard } from '../courses/course.mapper.ts';
import { toJobCard } from '../jobs/job.mapper.ts';
import type { BookmarksRepository } from './bookmarks.repository.ts';

export const createBookmarksService = (repository: BookmarksRepository) => ({
  async list(userId: string): Promise<Bookmarks> {
    const bookmarks = await repository.list(userId);
    return {
      courses: bookmarks.flatMap(({ course }) => (course ? [toCourseCard(course)] : [])),
      jobs: bookmarks.flatMap(({ job }) => (job ? [toJobCard(job)] : [])),
      books: bookmarks.flatMap(({ book }) => book ?? []),
    };
  },

  async add(userId: string, kind: BookmarkKind, id: string): Promise<void> {
    if (!(await repository.targetExists(kind, id))) throw notFound('Page');
    await repository.add(userId, kind, id);
  },

  async remove(userId: string, kind: BookmarkKind, id: string): Promise<void> {
    await repository.remove(userId, kind, id);
  },
});

export type BookmarksService = ReturnType<typeof createBookmarksService>;
