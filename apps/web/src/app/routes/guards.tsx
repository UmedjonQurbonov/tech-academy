import type { UserRole } from '@wta/shared';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '@/entities/session';
import { text } from '@/shared/i18n';
import { ButtonLink, LoadError, PageHeader, PageMeta, Skeleton } from '@/shared/ui';

const t = text.common.noAccess;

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
        <PageMeta title={t.tab} />
        <PageHeader title={t.title}>{t.body}</PageHeader>
        <ButtonLink to="/dashboard">{t.dashboard}</ButtonLink>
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
