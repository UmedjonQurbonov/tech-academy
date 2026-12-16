import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnswerInput, AssessmentQuestion } from '@wta/shared';
import {
  clearGuestAnswers,
  completeAttempt,
  readGuestAnswers,
  startAttempt,
} from '@/entities/assessment';
import { api } from '@/shared/api';

export const useQuestions = () =>
  useQuery({
    queryKey: ['assessment', 'questions'],
    queryFn: () => api<AssessmentQuestion[]>('/assessment/questions'),
    staleTime: 10 * 60_000,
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
