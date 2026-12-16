import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NotificationPage } from '@wta/shared';
import { api } from '../../lib/api.ts';

const KEY = ['notifications'];
const CHECK_MS = 2 * 60_000;

export const useNotifications = (page = 1) =>
  useQuery({
    queryKey: [...KEY, page],
    queryFn: () => api<NotificationPage>(`/me/notifications?page=${page}`),
    placeholderData: keepPreviousData,
    refetchInterval: CHECK_MS,
  });

/** Marks one notification as read, or all of them without an id. */
export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | undefined) =>
      api(id ? `/me/notifications/${id}/read` : '/me/notifications/read', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
