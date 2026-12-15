import type { Db } from '../../lib/prisma.ts';
import { courseCardSelect } from '../courses/course.mapper.ts';

const summarySelect = { id: true, slug: true, title: true, summary: true } as const;

export const createCareerPathsRepository = (db: Db) => ({
  list: () =>
    db.careerPath.findMany({
      select: summarySelect,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    }),

  findBySlug: (slug: string) =>
    db.careerPath.findUnique({
      where: { slug },
      select: {
        ...summarySelect,
        description: true,
        tasks: true,
        skills: true,
        steps: true,
        courses: {
          where: { status: 'PUBLISHED' },
          select: courseCardSelect,
          orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
          take: 6,
        },
      },
    }),
});

export type CareerPathsRepository = ReturnType<typeof createCareerPathsRepository>;
