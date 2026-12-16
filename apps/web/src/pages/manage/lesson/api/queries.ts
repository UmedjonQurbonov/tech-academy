import { useQuery } from '@tanstack/react-query';
import type { ManagedLesson } from '@wta/shared';
import { courseKey } from '@/entities/managed-item';
import { api } from '@/shared/api';

export const useManagedLesson = (courseId: string, lessonId: string) =>
  useQuery({
    queryKey: [...courseKey(courseId), 'lesson', lessonId],
    queryFn: () => api<ManagedLesson>(`/admin/courses/${courseId}/lessons/${lessonId}`),
    // The form takes its first values from here, so they must not be an old copy.
    gcTime: 0,
    staleTime: Infinity,
  });
