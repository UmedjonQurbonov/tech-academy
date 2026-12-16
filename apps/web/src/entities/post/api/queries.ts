import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Paginated, Post } from '@wta/shared';
import { api } from '@/shared/api';

export const usePostList = (key: string[], url: string, query: string, enabled = true) =>
  useQuery({
    queryKey: ['community', 'posts', ...key, query],
    queryFn: () => api<Paginated<Post>>(`${url}?${query}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const usePost = (id: string) =>
  useQuery({
    queryKey: ['community', 'post', id],
    queryFn: () => api<Post>(`/community/posts/${id}`),
  });

/** Counters of posts, comments and likes stand in many places, so everything is read again. */
export function useCommunityMutation<Input, Output = unknown>(
  send: (input: Input) => Promise<Output>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: async () => {
      // The number of notes stands on the page of the book.
      void queryClient.invalidateQueries({ queryKey: ['books', 'detail'] });
      await queryClient.invalidateQueries({ queryKey: ['community'] });
    },
  });
}
