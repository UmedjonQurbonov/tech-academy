import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookCard, BookDetail, MyReading, Paginated, ReadingRoom } from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useReadingRoom = () =>
  useQuery({ queryKey: ['books', 'room'], queryFn: () => api<ReadingRoom>('/reading-room') });

export const useBooks = (query: string) =>
  useQuery({
    queryKey: ['books', 'list', query],
    queryFn: () => api<Paginated<BookCard>>(`/books?${query}`),
    placeholderData: keepPreviousData,
  });

export const useBook = (slug: string) =>
  useQuery({
    queryKey: ['books', 'detail', slug],
    queryFn: () => api<BookDetail>(`/books/${encodeURIComponent(slug)}`),
  });

export const useMyReading = (enabled = true) =>
  useQuery({
    queryKey: ['books', 'reading'],
    queryFn: () => api<MyReading[]>('/me/reading'),
    enabled,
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
