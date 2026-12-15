import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AdminUserListItem, Paginated } from '@wta/shared';
import { useSearchParams } from 'react-router';
import { LoadError } from '../../components/shared/load-error.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { api } from '../../lib/api.ts';
import { formatDate, formatRole } from '../../lib/format.ts';

function UsersTable({ users }: { users: AdminUserListItem[] }) {
  return (
    // Scrollable on narrow screens, so it must be reachable by keyboard.
    <div
      role="region"
      aria-label="Users"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto rounded-card border border-line bg-white"
    >
      <table className="w-full min-w-2xl text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            {['Name', 'Email', 'Role', 'Status', 'Joined'].map((heading) => (
              <th key={heading} scope="col" className="px-5 py-3.5 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <tr key={user.id}>
              <th scope="row" className="px-5 py-3.5 font-semibold">
                {user.displayName}
              </th>
              <td className="px-5 py-3.5">{user.email}</td>
              <td className="px-5 py-3.5">
                <Badge>{formatRole(user.role)}</Badge>
              </td>
              <td className="px-5 py-3.5">
                {user.status === 'ACTIVE' ? 'Active' : <Badge tone="danger">Suspended</Badge>}
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function UsersPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1);
  const users = useQuery({
    queryKey: ['admin', 'users', page],
    queryFn: () => api<Paginated<AdminUserListItem>>(`/admin/users?page=${page}`),
    placeholderData: keepPreviousData,
  });
  const goTo = (target: number) => setParams({ page: String(target) });

  return (
    <div className="container-page py-12">
      <PageMeta title="Users" />
      <PageHeader title="Users">Everyone with an academy account, newest first.</PageHeader>
      {users.isPending && <Skeleton lines={6} />}
      {users.isError && <LoadError error={users.error} onRetry={() => void users.refetch()} />}
      {users.isSuccess && (
        <>
          {users.data.items.length > 0 ? (
            <UsersTable users={users.data.items} />
          ) : (
            <p className="text-muted">There are no users on this page.</p>
          )}
          <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-4">
            <Button variant="secondary" disabled={page <= 1} onClick={() => goTo(page - 1)}>
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={page * users.data.pageSize >= users.data.total}
              onClick={() => goTo(page + 1)}
            >
              Next
            </Button>
            <p className="text-sm text-muted" aria-live="polite">
              Page {page} of {Math.max(1, Math.ceil(users.data.total / users.data.pageSize))},{' '}
              {users.data.total} in total
            </p>
          </nav>
        </>
      )}
    </div>
  );
}
