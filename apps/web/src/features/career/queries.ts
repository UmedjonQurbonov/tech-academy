import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  JobApplicationInput,
  JobCard,
  JobDetail,
  MyJobApplication,
  Paginated,
} from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useJobs = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['jobs', 'list', params.toString()],
    queryFn: () => api<Paginated<JobCard>>(`/jobs?${params}`),
    placeholderData: keepPreviousData,
  });

export const useJob = (slug: string) =>
  useQuery({
    queryKey: ['jobs', 'detail', slug],
    queryFn: () => api<JobDetail>(`/jobs/${encodeURIComponent(slug)}`),
  });

export const useMyApplications = () =>
  useQuery({
    queryKey: ['jobs', 'applications'],
    queryFn: () => api<MyJobApplication[]>('/me/applications'),
  });

/** Sends an application, or withdraws it when called without one. */
export function useApplication(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body?: JobApplicationInput) =>
      api(`/jobs/${jobId}/application`, body ? { method: 'POST', body } : { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  });
}
