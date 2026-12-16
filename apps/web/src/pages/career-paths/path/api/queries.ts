import { useQuery } from '@tanstack/react-query';
import type { CareerPathDetail } from '@wta/shared';
import { api } from '@/shared/api';

export const useCareerPath = (slug: string) =>
  useQuery({
    queryKey: ['career-paths', slug],
    queryFn: () => api<CareerPathDetail>(`/career-paths/${encodeURIComponent(slug)}`),
  });
