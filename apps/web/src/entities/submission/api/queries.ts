import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Paginated, ReceivedSubmissionListItem } from '@wta/shared';
import { api } from '@/shared/api';

export const useSubmissions = (query: string, enabled = true) =>
  useQuery({
    enabled,
    queryKey: ['manage', 'submissions', 'list', query],
    queryFn: () => api<Paginated<ReceivedSubmissionListItem>>(`/admin/submissions?${query}`),
    placeholderData: keepPreviousData,
  });
