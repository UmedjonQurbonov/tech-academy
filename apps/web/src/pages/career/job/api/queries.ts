import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { JobApplicationInput, JobDetail } from '@wta/shared';
import { api } from '@/shared/api';

export const useJob = (slug: string) =>
  useQuery({
    queryKey: ['jobs', 'detail', slug],
    queryFn: () => api<JobDetail>(`/jobs/${encodeURIComponent(slug)}`),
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
