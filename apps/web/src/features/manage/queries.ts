import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  EventInput,
  JobInput,
  ManagedCohort,
  ManagedCourse,
  ManagedCoursePage,
  ManagedEvent,
  ManagedEventListItem,
  ManagedJob,
  ManagedJobListItem,
  ManagedLesson,
  NewCohortInput,
  Paginated,
  ReceivedSubmission,
  ReceivedSubmissionListItem,
  ReviewInput,
} from '@wta/shared';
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
  /** Below the item, for example "/modules". */
  path?: string;
  body?: unknown;
}

/**
 * Any change to a course, cohort, event or job. The API answers with the whole item, which replaces the
 * cached one. `affects` lists other views in this browser that are out of date after it.
 */
function useItemChange<T>(url: string, key: string[], affects: string[][]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ method, path = '', body }: Change) =>
      api<T | undefined>(`${url}${path}`, { method, body }),
    onSuccess: (item) => {
      if (item) queryClient.setQueryData(key, item);
      for (const queryKey of affects) void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export const useCourseChange = (id: string) =>
  useItemChange<ManagedCourse>(`/admin/courses/${id}`, courseKey(id), [
    ['manage', 'courses'],
    ['courses'],
    ['career-paths'],
    ['learning'],
    ['bookmarks'],
  ]);

export type CourseChange = ReturnType<typeof useCourseChange>;
/** What the status panel needs from any of them. */
export type ItemChange = Pick<CourseChange, 'isPending' | 'error' | 'reset'> & {
  mutate: (change: Change, options?: { onSuccess?: () => void }) => void;
};

interface ManagedItems {
  cohorts: { item: ManagedCohort; row: ManagedCohort; input: NewCohortInput };
  events: { item: ManagedEvent; row: ManagedEventListItem; input: EventInput };
  jobs: { item: ManagedJob; row: ManagedJobListItem; input: JobInput };
}
type ItemKind = keyof ManagedItems;

export const useManagedItems = <K extends ItemKind>(kind: K, query: string) =>
  useQuery({
    queryKey: ['manage', kind, 'list', query],
    queryFn: () => api<Paginated<ManagedItems[K]['row']>>(`/admin/${kind}?${query}`),
    placeholderData: keepPreviousData,
  });

export const useManagedItem = <K extends ItemKind>(kind: K, id: string) =>
  useQuery({
    queryKey: ['manage', kind, 'item', id],
    queryFn: () => api<ManagedItems[K]['item']>(`/admin/${kind}/${id}`),
    // The form takes its first values from here, so they must not be an old copy.
    gcTime: 0,
    staleTime: Infinity,
  });

export function useCreateItem<K extends ItemKind>(kind: K) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ManagedItems[K]['input']) =>
      api<ManagedItems[K]['item']>(`/admin/${kind}`, { method: 'POST', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['manage', kind, 'list'] }),
  });
}

export const useManagedItemChange = <K extends ItemKind>(kind: K, id: string) =>
  useItemChange<ManagedItems[K]['item']>(
    `/admin/${kind}/${id}`,
    ['manage', kind, 'item', id],
    [
      ['manage', kind, 'list'],
      ['manage', kind, 'applications'],
      ['manage', kind, 'pending'],
      [kind],
      // Their cards show the next cohort.
      ['courses'],
      ['bookmarks'],
    ],
  );

export const usePendingApplications = () =>
  useQuery({
    queryKey: ['manage', 'cohorts', 'pending'],
    queryFn: () => api<{ count: number }>('/admin/cohorts/pending'),
  });

export const useSubmissions = (query: string) =>
  useQuery({
    queryKey: ['manage', 'submissions', 'list', query],
    queryFn: () => api<Paginated<ReceivedSubmissionListItem>>(`/admin/submissions?${query}`),
    placeholderData: keepPreviousData,
  });

export const useReceivedSubmission = (id: string) =>
  useQuery({
    queryKey: ['manage', 'submissions', 'item', id],
    queryFn: () => api<ReceivedSubmission>(`/admin/submissions/${id}`),
  });

export function useReview(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ReviewInput) =>
      api<ReceivedSubmission>(`/admin/submissions/${id}/review`, { method: 'POST', body }),
    onSuccess: (submission) => {
      queryClient.setQueryData(['manage', 'submissions', 'item', id], submission);
      void queryClient.invalidateQueries({ queryKey: ['manage', 'submissions', 'list'] });
    },
  });
}
