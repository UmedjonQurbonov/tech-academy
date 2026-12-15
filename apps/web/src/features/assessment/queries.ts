import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AnswerInput,
  AssessmentAnswers,
  AssessmentAttempt,
  AssessmentOverview,
  AssessmentQuestion,
  AssessmentResult,
  SavedAssessmentResult,
} from '@wta/shared';
import { api } from '../../lib/api.ts';
import { clearGuestAnswers, readGuestAnswers } from './guest-answers.ts';

export const resultUrl = (id: string) => `/dashboard/assessment/${id}`;

const startAttempt = (answers: AssessmentAnswers) =>
  api<AssessmentAttempt>('/assessment/attempts', { method: 'POST', body: { answers } });

const completeAttempt = (id: string) =>
  api(`/assessment/attempts/${id}/complete`, { method: 'POST' });

export const useQuestions = () =>
  useQuery({
    queryKey: ['assessment', 'questions'],
    queryFn: () => api<AssessmentQuestion[]>('/assessment/questions'),
    staleTime: 10 * 60_000,
  });

export const useAssessmentOverview = (enabled = true) =>
  useQuery({
    queryKey: ['assessment', 'overview'],
    queryFn: () => api<AssessmentOverview>('/assessment/results'),
    enabled,
  });

export const useAssessmentResult = (id: string) =>
  useQuery({
    queryKey: ['assessment', 'result', id],
    queryFn: () => api<SavedAssessmentResult>(`/assessment/results/${id}`),
  });

/**
 * Opens the unfinished attempt or a new one, and adds what was answered before logging in.
 * A query rather than a mutation, because repeating it returns the same attempt.
 */
export const useCurrentAttempt = () =>
  useQuery({
    queryKey: ['assessment', 'attempt'],
    queryFn: async () => {
      const attempt = await startAttempt(readGuestAnswers());
      clearGuestAnswers();
      return attempt;
    },
    // The page keeps its own copy of the answers, so ask again only on the next visit.
    staleTime: Infinity,
    gcTime: 0,
  });

export function useSaveAnswer(attemptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answer: AnswerInput) =>
      api(`/assessment/attempts/${attemptId}/answers`, { method: 'POST', body: answer }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assessment', 'overview'] }),
  });
}

export function useCompleteAttempt(attemptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => completeAttempt(attemptId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assessment', 'overview'] }),
  });
}

export const useExampleResult = () =>
  useQuery({
    queryKey: ['assessment', 'example'],
    queryFn: () => api<AssessmentResult>('/assessment/example'),
    staleTime: 10 * 60_000,
  });

export const useGuestResult = (answers: AssessmentAnswers) =>
  useQuery({
    queryKey: ['assessment', 'preview', answers],
    queryFn: () =>
      api<AssessmentResult>('/assessment/preview', { method: 'POST', body: { answers } }),
  });

/** Saves a finished guest assessment to the account that was just opened. Returns its id. */
export function useSaveGuestResult(answers: AssessmentAnswers) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ['assessment', 'save-guest', answers],
    queryFn: async () => {
      const { id } = await startAttempt(answers);
      await completeAttempt(id);
      clearGuestAnswers();
      await queryClient.invalidateQueries({ queryKey: ['assessment', 'overview'] });
      return id;
    },
    staleTime: Infinity,
    gcTime: 0,
  });
}
