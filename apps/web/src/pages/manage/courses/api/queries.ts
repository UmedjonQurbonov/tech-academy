import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ManagedCoursePage } from '@wta/shared';
import { api } from '@/shared/api';

export const useManagedCourses = (query: string) =>
  useQuery({
    queryKey: ['manage', 'courses', query],
    queryFn: () => api<ManagedCoursePage>(`/admin/courses?${query}`),
    placeholderData: keepPreviousData,
  });
