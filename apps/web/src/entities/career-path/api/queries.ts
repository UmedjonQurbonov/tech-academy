import { useQuery } from '@tanstack/react-query';
import type { CareerPathSummary } from '@wta/shared';
import { api } from '@/shared/api';

export const useCareerPaths = () =>
  useQuery({
    queryKey: ['career-paths'],
    queryFn: () => api<CareerPathSummary[]>('/career-paths'),
    staleTime: 10 * 60_000,
  });
