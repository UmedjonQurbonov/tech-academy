import { useQuery } from '@tanstack/react-query';
import type { AssessmentResult } from '@wta/shared';
import { api } from '@/shared/api';

export const useExampleResult = () =>
  useQuery({
    queryKey: ['assessment', 'example'],
    queryFn: () => api<AssessmentResult>('/assessment/example'),
    staleTime: 10 * 60_000,
  });
