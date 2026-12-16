import { useQuery } from '@tanstack/react-query';
import type { Activity } from '@wta/shared';
import { api } from '../../lib/api.ts';

export const useActivity = () =>
  useQuery({
    queryKey: ['activity'],
    queryFn: () => api<Activity>('/me/activity'),
    // It changes with almost anything the student does on other pages.
    staleTime: 0,
  });
