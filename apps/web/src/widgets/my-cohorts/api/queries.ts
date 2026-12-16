import { useQuery } from '@tanstack/react-query';
import type { MyCohort } from '@wta/shared';
import { api } from '@/shared/api';

export const useMyCohorts = () =>
  useQuery({ queryKey: ['cohorts'], queryFn: () => api<MyCohort[]>('/me/cohorts') });
