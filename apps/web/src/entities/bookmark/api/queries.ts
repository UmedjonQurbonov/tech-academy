import { useQuery } from '@tanstack/react-query';
import type { Bookmarks } from '@wta/shared';
import { api } from '@/shared/api';

export const useBookmarks = (enabled = true) =>
  useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => api<Bookmarks>('/me/bookmarks'),
    enabled,
  });
