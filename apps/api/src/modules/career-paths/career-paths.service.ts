import type { CareerPathDetail, CareerPathSummary } from '@wta/shared';
import { notFound } from '../../lib/errors.ts';
import { toCourseCard } from '../courses/course.mapper.ts';
import type { CareerPathsRepository } from './career-paths.repository.ts';

export const createCareerPathsService = (repository: CareerPathsRepository) => ({
  list: (): Promise<CareerPathSummary[]> => repository.list(),

  async get(slug: string): Promise<CareerPathDetail> {
    const path = await repository.findBySlug(slug);
    if (!path) throw notFound('Career path');
    return { ...path, courses: path.courses.map(toCourseCard) };
  },
});

export type CareerPathsService = ReturnType<typeof createCareerPathsService>;
