import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ReportDecisionInput } from '@wta/shared';
import { api } from '@/shared/api';

export function useReportChange(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (decision: ReportDecisionInput | 'restore') =>
      decision === 'restore'
        ? api(`/admin/reports/${reportId}/restore`, { method: 'POST' })
        : api(`/admin/reports/${reportId}/decision`, { method: 'POST', body: decision }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['community'] });
      return queryClient.invalidateQueries({ queryKey: ['manage', 'reports'] });
    },
  });
}
