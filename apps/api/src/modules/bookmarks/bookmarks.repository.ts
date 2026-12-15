import type { BookmarkKind } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';
import { courseCardSelect } from '../courses/course.mapper.ts';
import { jobCardSelect } from '../jobs/job.mapper.ts';

const LIMIT = 200;

const target = (kind: BookmarkKind, id: string) =>
  kind === 'courses' ? { courseId: id } : { jobId: id };

export const createBookmarksRepository = (db: Db) => ({
  list: (userId: string) =>
    db.bookmark.findMany({
      // A course that left the catalogue has no page to open any more.
      where: { userId, OR: [{ course: { status: 'PUBLISHED' } }, { jobId: { not: null } }] },
      select: { course: { select: courseCardSelect }, job: { select: jobCardSelect } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: LIMIT,
    }),

  targetExists: async (kind: BookmarkKind, id: string) =>
    (kind === 'courses'
      ? await db.course.count({ where: { id, status: 'PUBLISHED' } })
      : await db.job.count({ where: { id, status: { not: 'DRAFT' } } })) > 0,

  add: (userId: string, kind: BookmarkKind, id: string) =>
    db.bookmark.createMany({ data: { userId, ...target(kind, id) }, skipDuplicates: true }),

  remove: (userId: string, kind: BookmarkKind, id: string) =>
    db.bookmark.deleteMany({ where: { userId, ...target(kind, id) } }),
});

export type BookmarksRepository = ReturnType<typeof createBookmarksRepository>;
