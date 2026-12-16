import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { EventCard, MyEvents, Paginated } from '@wta/shared';
import { api } from '@/shared/api';

export const useEvents = (params: URLSearchParams) =>
  useQuery({
    queryKey: ['events', 'list', params.toString()],
    queryFn: () => api<Paginated<EventCard>>(`/events?${params}`),
    placeholderData: keepPreviousData,
  });

export const useMyEvents = () =>
  useQuery({ queryKey: ['events', 'mine'], queryFn: () => api<MyEvents>('/me/events') });
