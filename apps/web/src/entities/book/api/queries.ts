import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { BookCard, MyReading, Paginated, ReadingRoom } from '@wta/shared';
import { api } from '@/shared/api';

export const useReadingRoom = () =>
  useQuery({ queryKey: ['books', 'room'], queryFn: () => api<ReadingRoom>('/reading-room') });

export const useBooks = (query: string) =>
  useQuery({
    queryKey: ['books', 'list', query],
    queryFn: () => api<Paginated<BookCard>>(`/books?${query}`),
    placeholderData: keepPreviousData,
  });

export const useMyReading = (enabled = true) =>
  useQuery({
    queryKey: ['books', 'reading'],
    queryFn: () => api<MyReading[]>('/me/reading'),
    enabled,
  });
