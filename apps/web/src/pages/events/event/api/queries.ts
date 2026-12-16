import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EventDetail } from '@wta/shared';
import { api } from '@/shared/api';

export const useEvent = (slug: string) =>
  useQuery({
    queryKey: ['events', 'detail', slug],
    queryFn: () => api<EventDetail>(`/events/${encodeURIComponent(slug)}`),
  });

export function useRegistration(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (registered: boolean) =>
      api(`/events/${eventId}/register`, { method: registered ? 'POST' : 'DELETE' }),
    // Also after a refusal: the event may be full or cancelled by now.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}
