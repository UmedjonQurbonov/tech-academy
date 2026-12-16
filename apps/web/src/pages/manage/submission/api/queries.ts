import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReceivedSubmission, ReviewInput } from '@wta/shared';
import { api } from '@/shared/api';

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
