import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { CourseCard, CourseProgress, Paginated } from '@wta/shared';
import { api } from '@/shared/api';

export const useCourses = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['courses', 'list', params.toString()],
    queryFn: () => api<Paginated<CourseCard>>(`/courses?${params}`),
    placeholderData: keepPreviousData,
  });

export const useMyCourses = () =>
  useQuery({
    queryKey: ['learning', 'list'],
    queryFn: () => api<CourseProgress[]>('/me/courses'),
  });
