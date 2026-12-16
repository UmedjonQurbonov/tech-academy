import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BookCollectionInput,
  BookInput,
  EventInput,
  JobInput,
  ManagedBook,
  ManagedBookListItem,
  ManagedCohort,
  ManagedCollection,
  ManagedCourse,
  ManagedEvent,
  ManagedEventListItem,
  ManagedJob,
  ManagedJobListItem,
  NewCohortInput,
  Paginated,
} from '@wta/shared';
import { api } from '@/shared/api';

/** The figures of the overview. */
export const STATS_KEY = ['manage', 'stats'];

export const courseKey = (id: string) => ['manage', 'course', id];

export const useManagedCourse = (id: string) =>
  useQuery({
    queryKey: courseKey(id),
    queryFn: () => api<ManagedCourse>(`/admin/courses/${id}`),
  });

export interface Change {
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

interface ManagedItems {
  cohorts: { item: ManagedCohort; row: ManagedCohort; input: NewCohortInput };
  events: { item: ManagedEvent; row: ManagedEventListItem; input: EventInput };
  books: { item: ManagedBook; row: ManagedBookListItem; input: BookInput };
  'book-lists': { item: ManagedCollection; row: ManagedCollection; input: BookCollectionInput };
  jobs: { item: ManagedJob; row: ManagedJobListItem; input: JobInput };
}
type ItemKind = keyof ManagedItems;

export const useManagedItems = <K extends ItemKind>(kind: K, query: string, enabled = true) =>
  useQuery({
    enabled,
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
      STATS_KEY,
      [kind],
      // Reading lists stand among the books.
      ['books'],
      // Their cards show the next cohort.
      ['courses'],
      ['bookmarks'],
    ],
  );

export const usePendingApplications = (enabled = true) =>
  useQuery({
    enabled,
    queryKey: ['manage', 'cohorts', 'pending'],
    queryFn: () => api<{ count: number }>('/admin/cohorts/pending'),
  });
