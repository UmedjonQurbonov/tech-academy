import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ManagedCourse, ManagedCoursePage, ManagedLesson } from '@wta/shared';
import { api } from '../../lib/api.ts';

const courseKey = (id: string) => ['manage', 'course', id];

export const useManagedCourses = (query: string) =>
  useQuery({
    queryKey: ['manage', 'courses', query],
    queryFn: () => api<ManagedCoursePage>(`/admin/courses?${query}`),
    placeholderData: keepPreviousData,
  });

export const useManagedCourse = (id: string) =>
  useQuery({
    queryKey: courseKey(id),
    queryFn: () => api<ManagedCourse>(`/admin/courses/${id}`),
  });

export const useManagedLesson = (courseId: string, lessonId: string) =>
  useQuery({
    queryKey: [...courseKey(courseId), 'lesson', lessonId],
    queryFn: () => api<ManagedLesson>(`/admin/courses/${courseId}/lessons/${lessonId}`),
    // The form takes its first values from here, so they must not be an old copy.
    gcTime: 0,
    staleTime: Infinity,
  });

interface Change {
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Below the course, for example "/modules". */
  path?: string;
  body?: unknown;
}

/** Any change to a course. The API answers with the whole course, which replaces the cached one. */
export function useCourseChange(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ method, path = '', body }: Change) =>
      api<ManagedCourse | undefined>(`/admin/courses/${courseId}${path}`, { method, body }),
    onSuccess: (course) => {
      if (course) queryClient.setQueryData(courseKey(courseId), course);
      // Students' and visitors' views of the course in this browser are out of date now.
      for (const key of [['manage', 'courses'], ['courses'], ['career-paths'], ['learning']]) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}

export type CourseChange = ReturnType<typeof useCourseChange>;
