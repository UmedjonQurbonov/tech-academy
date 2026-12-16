import { useQuery } from '@tanstack/react-query';
import type { AssessmentAnswers, AssessmentAttempt, AssessmentOverview } from '@wta/shared';
import { api } from '@/shared/api';

export const resultUrl = (id: string) => `/dashboard/assessment/${id}`;

export const startAttempt = (answers: AssessmentAnswers) =>
  api<AssessmentAttempt>('/assessment/attempts', { method: 'POST', body: { answers } });

export const completeAttempt = (id: string) =>
  api(`/assessment/attempts/${id}/complete`, { method: 'POST' });

export const useAssessmentOverview = (enabled = true) =>
  useQuery({
    queryKey: ['assessment', 'overview'],
    queryFn: () => api<AssessmentOverview>('/assessment/results'),
    enabled,
  });
