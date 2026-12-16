import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Comment, Paginated } from '@wta/shared';
import { useCommunityMutation } from '@/entities/post';
import { api } from '@/shared/api';

export const COMMENTS_PER_PAGE = 20;

export const useComments = (postId: string, page: number) =>
  useQuery({
    queryKey: ['community', 'comments', postId, page],
    queryFn: () =>
      api<Paginated<Comment>>(
        `/community/posts/${postId}/comments?page=${page}&pageSize=${COMMENTS_PER_PAGE}`,
      ),
    placeholderData: keepPreviousData,
  });

export const useAddComment = (postId: string) =>
  useCommunityMutation((body: { body: string }) =>
    api<Comment>(`/community/posts/${postId}/comments`, { method: 'POST', body }),
  );
