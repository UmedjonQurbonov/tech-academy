import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Comment,
  ContentKind,
  Member,
  NoteInput,
  Paginated,
  Post,
  PostInput,
  ReportInput,
  TopicSummary,
} from '@wta/shared';
import { api } from '../../lib/api.ts';

export const COMMENTS_PER_PAGE = 20;

const usePostList = (key: string[], url: string, query: string, enabled = true) =>
  useQuery({
    queryKey: ['community', 'posts', ...key, query],
    queryFn: () => api<Paginated<Post>>(`${url}?${query}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const usePosts = (query: string) => usePostList(['board'], '/community/posts', query);
export const useMyPosts = (page: number) => usePostList(['mine'], '/me/posts', `page=${page}`);
export const useMemberPosts = (memberId: string, page: number) =>
  usePostList([memberId], `/community/members/${memberId}/posts`, `page=${page}`);
export const useNotes = (bookId: string, page: number) =>
  usePostList([bookId], `/community/books/${bookId}/notes`, `page=${page}`);

export const useTopics = () =>
  useQuery({
    queryKey: ['community', 'topics'],
    queryFn: () => api<TopicSummary[]>('/community/topics'),
  });

export const usePost = (id: string) =>
  useQuery({
    queryKey: ['community', 'post', id],
    queryFn: () => api<Post>(`/community/posts/${id}`),
  });

export const useMember = (id: string) =>
  useQuery({
    queryKey: ['community', 'member', id],
    queryFn: () => api<Member>(`/community/members/${id}`),
  });

export const useComments = (postId: string, page: number) =>
  useQuery({
    queryKey: ['community', 'comments', postId, page],
    queryFn: () =>
      api<Paginated<Comment>>(
        `/community/posts/${postId}/comments?page=${page}&pageSize=${COMMENTS_PER_PAGE}`,
      ),
    placeholderData: keepPreviousData,
  });

/** Counters of posts, comments and likes stand in many places, so everything is read again. */
function useCommunityMutation<Input, Output = unknown>(send: (input: Input) => Promise<Output>) {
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

export const useSavePost = (id?: string) =>
  useCommunityMutation((body: PostInput) =>
    api<Post>(id ? `/community/posts/${id}` : '/community/posts', {
      method: id ? 'PATCH' : 'POST',
      body,
    }),
  );

export const useAddNote = (bookId: string) =>
  useCommunityMutation((body: NoteInput) =>
    api<Post>(`/community/books/${bookId}/notes`, { method: 'POST', body }),
  );

export const useAddComment = (postId: string) =>
  useCommunityMutation((body: { body: string }) =>
    api<Comment>(`/community/posts/${postId}/comments`, { method: 'POST', body }),
  );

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
