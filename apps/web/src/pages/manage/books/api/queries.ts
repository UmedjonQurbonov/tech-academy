import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookPick, BookPickInput } from '@wta/shared';
import { api } from '@/shared/api';

const PICKS = ['manage', 'books', 'picks'];

export const useBookPicks = () =>
  useQuery({ queryKey: PICKS, queryFn: () => api<BookPick[]>('/admin/books/picks') });

/** Sets the Book of the Month, or clears the month when there is no book. */
export function useBookPickChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ month, bookId }: Pick<BookPickInput, 'month'> & { bookId?: string }) =>
      bookId
        ? api('/admin/books/picks', { method: 'PUT', body: { month, bookId } })
        : api(`/admin/books/picks/${month}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['books'] });
      return queryClient.invalidateQueries({ queryKey: PICKS });
    },
  });
}
