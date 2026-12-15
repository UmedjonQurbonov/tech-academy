import type { CourseListQuery } from '@wta/shared';
import { COURSE_DURATIONS } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';
import { courseCardSelect, outlineSelect } from './course.mapper.ts';

const orderBy = {
  newest: [{ publishedAt: 'desc' }, { id: 'desc' }],
  title: [{ title: 'asc' }, { id: 'asc' }],
  shortest: [{ durationMinutes: 'asc' }, { id: 'asc' }],
} satisfies Record<CourseListQuery['sort'], Prisma.CourseOrderByWithRelationInput[]>;

export const createCatalogRepository = (db: Db) => ({
  listPublished(query: CourseListQuery) {
    const duration = query.duration && COURSE_DURATIONS[query.duration];
    const where: Prisma.CourseWhereInput = {
      status: 'PUBLISHED',
      level: query.level,
      format: query.format,
      careerPath: query.path ? { slug: query.path } : undefined,
      durationMinutes: duration && { gte: duration.from, lt: duration.to },
      OR: query.search
        ? [
            { title: { contains: query.search, mode: 'insensitive' } },
            { summary: { contains: query.search, mode: 'insensitive' } },
            { careerPath: { title: { contains: query.search, mode: 'insensitive' } } },
          ]
        : undefined,
    };
    return db.$transaction([
      db.course.findMany({
        where,
        select: courseCardSelect,
        orderBy: orderBy[query.sort],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      db.course.count({ where }),
    ]);
  },

  findPublished: (slug: string) =>
    db.course.findFirst({
      where: { slug, status: 'PUBLISHED' },
      select: {
        ...courseCardSelect,
        description: true,
        outcomes: true,
        modules: outlineSelect,
        teacher: {
          select: { profile: { select: { displayName: true, headline: true, teacherBio: true } } },
        },
      },
    }),
});

export type CatalogRepository = ReturnType<typeof createCatalogRepository>;
