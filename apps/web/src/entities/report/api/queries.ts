import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Paginated, Report } from '@wta/shared';
import { api } from '@/shared/api';

export const useReports = (query: string, enabled = true) =>
  useQuery({
    queryKey: ['manage', 'reports', query],
    queryFn: () => api<Paginated<Report>>(`/admin/reports?${query}`),
    placeholderData: keepPreviousData,
    enabled,
  });

/** The first page of the queue, so that one request serves the menu and the page. */
export const useOpenReports = (enabled: boolean) => useReports('', enabled);
