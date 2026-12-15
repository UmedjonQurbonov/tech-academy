import type { UserRole } from '@wta/shared';
import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadError } from '../../components/shared/load-error.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { useSession } from './session.ts';

/**
 * Guards decide what to show. They are not a security boundary: the API checks every request.
 */
export function RequireAuth({ roles }: { roles?: UserRole[] }) {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) {
    return (
      <div className="container-page max-w-2xl py-16">
        <Skeleton />
      </div>
    );
  }
  if (session.isError) {
    return (
      <div className="container-page max-w-2xl py-16">
        <LoadError error={session.error} onRetry={() => void session.refetch()} />
      </div>
    );
  }
  const { user } = session.data;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container-page py-20">
        <PageMeta title="No access" />
        <PageHeader title="You do not have access to this page">
          It is available to academy staff only.
        </PageHeader>
        <ButtonLink to="/dashboard">Go to your dashboard</ButtonLink>
      </div>
    );
  }
  return <Outlet />;
}

/** Sends signed-in users on, which also completes a successful login or registration. */
export function GuestOnly() {
  const session = useSession();
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  if (session.data?.user) return <Navigate to={state?.from ?? '/dashboard'} replace />;
  return <Outlet />;
}
