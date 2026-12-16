import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Skeleton } from '../ui/skeleton.tsx';
import { LoadError } from './load-error.tsx';
import { commonText } from '../../i18n/index.ts';

interface QueryViewProps<T> {
  query: UseQueryResult<T, Error>;
  lines?: number;
  children: (data: T) => ReactNode;
}

/** Loading and error states for a query, so that no page forgets them. */
export function QueryView<T>({ query, lines, children }: QueryViewProps<T>) {
  if (query.isPending) return <Skeleton lines={lines} />;
  // After a failed refresh the data already on screen is still the best thing to show.
  if (query.data === undefined) {
    return (
      <LoadError
        error={query.error ?? new Error(commonText().wrong)}
        onRetry={() => void query.refetch()}
      />
    );
  }
  return children(query.data);
}
