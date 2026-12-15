import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookmarkKind, Bookmarks } from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useBookmarks = (enabled = true) =>
  useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => api<Bookmarks>('/me/bookmarks'),
    enabled,
  });

export function useBookmarkChange(kind: BookmarkKind, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (saved: boolean) =>
      api(`/me/bookmarks/${kind}/${id}`, { method: saved ? 'PUT' : 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookmarks'] }),
  });
}
