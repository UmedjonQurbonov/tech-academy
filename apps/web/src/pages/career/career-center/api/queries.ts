import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { JobCard, Paginated } from '@wta/shared';
import { api } from '@/shared/api';

export const useJobs = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['jobs', 'list', params.toString()],
    queryFn: () => api<Paginated<JobCard>>(`/jobs?${params}`),
    placeholderData: keepPreviousData,
  });
