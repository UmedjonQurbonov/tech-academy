import { useQuery } from '@tanstack/react-query';
import type { MyJobApplication } from '@wta/shared';
import { api } from '@/shared/api';

export const useMyApplications = () =>
  useQuery({
    queryKey: ['jobs', 'applications'],
    queryFn: () => api<MyJobApplication[]>('/me/applications'),
  });
