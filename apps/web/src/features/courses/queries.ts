import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CareerPathDetail,
  CareerPathSummary,
  CourseCard,
  CourseDetail,
  Paginated,
} from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useCareerPaths = () =>
  useQuery({
    queryKey: ['career-paths'],
    queryFn: () => api<CareerPathSummary[]>('/career-paths'),
    staleTime: 10 * 60_000,
  });

export const useCareerPath = (slug: string) =>
  useQuery({
    queryKey: ['career-paths', slug],
    queryFn: () => api<CareerPathDetail>(`/career-paths/${encodeURIComponent(slug)}`),
  });

export const useCourses = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['courses', 'list', params.toString()],
    queryFn: () => api<Paginated<CourseCard>>(`/courses?${params}`),
    placeholderData: keepPreviousData,
  });

export const useCourse = (slug: string) =>
  useQuery({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => api<CourseDetail>(`/courses/${encodeURIComponent(slug)}`),
  });

export function useEnroll(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/courses/${courseId}/enroll`, { method: 'POST' }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['courses', 'detail'] }),
        queryClient.invalidateQueries({ queryKey: ['learning'] }),
      ]),
  });
}
