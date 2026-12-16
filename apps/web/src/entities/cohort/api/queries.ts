import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CohortApplicationInput } from '@wta/shared';
import { api } from '@/shared/api';

/** Sends an application, or withdraws it when called without one. */
export function useCohortApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cohortId, body }: { cohortId: string; body?: CohortApplicationInput }) =>
      api(
        `/cohorts/${cohortId}/application`,
        body ? { method: 'POST', body } : { method: 'DELETE' },
      ),
    onSuccess: () =>
      Promise.all(
        [['cohorts'], ['courses', 'detail'], ['learning']].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
