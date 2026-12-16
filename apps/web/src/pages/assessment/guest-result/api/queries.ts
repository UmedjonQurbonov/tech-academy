import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { AssessmentAnswers, AssessmentResult } from '@wta/shared';
import { clearGuestAnswers, completeAttempt, startAttempt } from '@/entities/assessment';
import { api } from '@/shared/api';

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
