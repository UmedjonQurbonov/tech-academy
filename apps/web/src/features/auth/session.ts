import type { SessionResponse } from '@wta/shared';
import type { QueryClient } from '@tanstack/react-query';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { api } from '../../lib/api.ts';
import { SESSION_KEY } from '../../lib/query-client.ts';

export const useSession = () =>
  useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => api<SessionResponse>('/auth/me'),
    staleTime: 5 * 60_000,
  });

/** Posts to an endpoint that answers with the signed-in user, and remembers the result. */
export function useSessionMutation<T>(method: 'POST' | 'PATCH', path: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: T) => api<SessionResponse>(path, { method, body }),
    onSuccess: (session) => {
      queryClient.setQueryData(SESSION_KEY, session);
      // These pages show what belongs to this visitor, such as a registration or a name.
      for (const key of ['courses', 'events', 'jobs', 'books', 'community']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}

/** Drops everything cached, so that the next person on this device sees none of it. */
export function forgetSession(queryClient: QueryClient) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] });
  queryClient.setQueryData(SESSION_KEY, { user: null });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSuccess: async () => {
      // Leave the protected page first. Without flushSync its guard could still be on screen when
      // the session is cleared, and would send the next person who logs in back to this page.
      await navigate('/', { flushSync: true });
      forgetSession(queryClient);
    },
  });
}
