import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ContentKind, ReportInput } from '@wta/shared';
import { useCommunityMutation } from '@/entities/post';
import { api } from '@/shared/api';

/** A deleted post takes its page with it, so the caller leaves that page before lists refresh. */
export function useRemove(kind: ContentKind, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/community/${kind}/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['community', 'comments', id] });
      void queryClient.invalidateQueries({ queryKey: ['books', 'detail'] });
      void queryClient.invalidateQueries({
        queryKey: ['community'],
        predicate: ({ queryKey }) => !(queryKey[1] === 'post' && queryKey[2] === id),
      });
    },
  });
}

export const useLike = (kind: ContentKind, id: string) =>
  useCommunityMutation((liked: boolean) =>
    api(`/community/${kind}/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  );

export const useReport = () =>
  useMutation({
    mutationFn: (body: ReportInput) => api('/community/reports', { method: 'POST', body }),
  });
