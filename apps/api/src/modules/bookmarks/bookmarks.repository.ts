import type { BookmarkKind } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';
import { bookCardSelect } from '../books/book.mapper.ts';
import { courseCardSelect } from '../courses/course.mapper.ts';
import { jobCardSelect } from '../jobs/job.mapper.ts';

const LIMIT = 200;

const target = (kind: BookmarkKind, id: string) =>
  ({ courses: { courseId: id }, jobs: { jobId: id }, books: { bookId: id } })[kind];

export const createBookmarksRepository = (db: Db) => ({
  list: (userId: string) =>
    db.bookmark.findMany({
      // A course or a book that was archived has no page to open any more.
      where: {
        userId,
        OR: [
          { course: { status: 'PUBLISHED' } },
          { book: { status: 'PUBLISHED' } },
          { jobId: { not: null } },
        ],
      },
      select: {
        course: { select: courseCardSelect },
        job: { select: jobCardSelect },
        book: { select: bookCardSelect },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: LIMIT,
    }),

  async targetExists(kind: BookmarkKind, id: string) {
    const count = {
      courses: () => db.course.count({ where: { id, status: 'PUBLISHED' } }),
      jobs: () => db.job.count({ where: { id, status: { not: 'DRAFT' } } }),
      books: () => db.book.count({ where: { id, status: 'PUBLISHED' } }),
    };
    return (await count[kind]()) > 0;
  },

  add: (userId: string, kind: BookmarkKind, id: string) =>
    db.bookmark.createMany({ data: { userId, ...target(kind, id) }, skipDuplicates: true }),

  remove: (userId: string, kind: BookmarkKind, id: string) =>
    db.bookmark.deleteMany({ where: { userId, ...target(kind, id) } }),
});

export type BookmarksRepository = ReturnType<typeof createBookmarksRepository>;
