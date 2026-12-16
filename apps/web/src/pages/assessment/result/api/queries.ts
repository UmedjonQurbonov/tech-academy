import { useQuery } from '@tanstack/react-query';
import type { SavedAssessmentResult } from '@wta/shared';
import { api } from '@/shared/api';

export const useAssessmentResult = (id: string) =>
  useQuery({
    queryKey: ['assessment', 'result', id],
    queryFn: () => api<SavedAssessmentResult>(`/assessment/results/${id}`),
  });
