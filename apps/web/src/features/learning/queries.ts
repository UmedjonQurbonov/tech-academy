import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CourseProgress, LearningCourse, LessonContent } from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useMyCourses = () =>
  useQuery({
    queryKey: ['learning', 'list'],
    queryFn: () => api<CourseProgress[]>('/me/courses'),
  });

export const useLearningCourse = (courseId: string) =>
  useQuery({
    queryKey: ['learning', 'course', courseId],
    queryFn: () => api<LearningCourse>(`/me/courses/${courseId}`),
  });

export const useLesson = (courseId: string, lessonId: string) =>
  useQuery({
    queryKey: ['learning', 'lesson', courseId, lessonId],
    queryFn: () => api<LessonContent>(`/courses/${courseId}/lessons/${lessonId}`),
    staleTime: 5 * 60_000,
  });

export function useCompleteLesson(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (completed: boolean) =>
      api(`/lessons/${lessonId}/complete`, { method: completed ? 'POST' : 'DELETE' }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['learning', 'course', courseId] }),
        queryClient.invalidateQueries({ queryKey: ['learning', 'list'] }),
      ]),
  });
}
