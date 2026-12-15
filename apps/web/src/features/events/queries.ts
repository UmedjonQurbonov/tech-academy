import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EventCard, EventDetail, MyEvents, Paginated } from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useEvents = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['events', 'list', params.toString()],
    queryFn: () => api<Paginated<EventCard>>(`/events?${params}`),
    placeholderData: keepPreviousData,
  });

export const useEvent = (slug: string) =>
  useQuery({
    queryKey: ['events', 'detail', slug],
    queryFn: () => api<EventDetail>(`/events/${encodeURIComponent(slug)}`),
  });

export const useMyEvents = () =>
  useQuery({ queryKey: ['events', 'mine'], queryFn: () => api<MyEvents>('/me/events') });

export function useRegistration(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (registered: boolean) =>
      api(`/events/${eventId}/register`, { method: registered ? 'POST' : 'DELETE' }),
    // Also after a refusal: the event may be full or cancelled by now.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}
