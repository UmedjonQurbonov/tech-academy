import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { BookmarkKind } from '@wta/shared';
import { api } from '@/shared/api';

export function useBookmarkChange(kind: BookmarkKind, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (saved: boolean) =>
      api(`/me/bookmarks/${kind}/${id}`, { method: saved ? 'PUT' : 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookmarks'] }),
  });
}
