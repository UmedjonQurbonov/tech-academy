import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookDetail, NoteInput, Post } from '@wta/shared';
import { useCommunityMutation, usePostList } from '@/entities/post';
import { api } from '@/shared/api';

export const useBook = (slug: string) =>
  useQuery({
    queryKey: ['books', 'detail', slug],
    queryFn: () => api<BookDetail>(`/books/${encodeURIComponent(slug)}`),
  });

/** Saves the last chapter read. null takes the book off the reader's list. */
export function useReadingChange(bookId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (chapter: number | null) =>
      api(`/me/reading/${bookId}`, {
        method: chapter === null ? 'DELETE' : 'PUT',
        body: chapter === null ? undefined : { chapter },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['books'] }),
  });
}

export const useNotes = (bookId: string, page: number) =>
  usePostList([bookId], `/community/books/${bookId}/notes`, `page=${page}`);

export const useAddNote = (bookId: string) =>
  useCommunityMutation((body: NoteInput) =>
    api<Post>(`/community/books/${bookId}/notes`, { method: 'POST', body }),
  );
