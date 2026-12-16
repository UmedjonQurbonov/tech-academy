import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CourseDetail } from '@wta/shared';
import { api } from '@/shared/api';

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
