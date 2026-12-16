import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './api.ts';

export const SESSION_KEY = ['session'] as const;

/** A 401 means the session ended elsewhere: forget the user, and the route guard asks to sign in. */
function onError(error: Error) {
  if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') {
    queryClient.setQueryData(SESSION_KEY, { user: null });
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Only connection problems are worth repeating: other errors would come back the same.
      retry: (count, error) =>
        count < 2 && error instanceof ApiError && error.code === 'NETWORK_ERROR',
    },
  },
});
