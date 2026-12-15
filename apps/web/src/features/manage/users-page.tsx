import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminUserListItem, Paginated } from '@wta/shared';
import { updateUserAccessSchema, USER_ROLES, USER_STATUSES } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Table } from '../../components/shared/table.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Dialog } from '../../components/ui/dialog.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { api } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { FilterBar, useFilters } from './filters.tsx';

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: formatEnum(value) }));

function AccessDialog({ user, onClose }: { user: AdminUserListItem; onClose: () => void }) {
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(updateUserAccessSchema),
    defaultValues: { role: user.role, status: user.status },
  });
  const { errors, isSubmitting } = form.formState;

  return (
    <Dialog title={`Access for ${user.displayName}`} onCancel={onClose}>
      <p className="mt-2 text-sm wrap-anywhere text-muted">{user.email}</p>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit(async (body) => {
          try {
            await api(`/admin/users/${user.id}`, { method: 'PATCH', body });
            await queryClient.invalidateQueries({ queryKey: ['manage', 'users'] });
            onClose();
          } catch (error) {
            showServerErrors(form, error);
          }
        })}
      >
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <SelectField
          label="Role"
          hint="Teachers manage their own courses. Administrators manage everything."
          options={toOptions(USER_ROLES)}
          {...form.register('role')}
        />
        <SelectField
          label="Status"
          hint="A suspended person is logged out at once and cannot log in."
          options={toOptions(USER_STATUSES)}
          {...form.register('status')}
        />
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" pending={isSubmitting}>
            Save access
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function UsersPage() {
  const me = useSession().data?.user;
  const filters = useFilters();
  const [editing, setEditing] = useState<AdminUserListItem>();
  const query = filters.params.toString();
  const users = useQuery({
    queryKey: ['manage', 'users', query],
    queryFn: () => api<Paginated<AdminUserListItem>>(`/admin/users?${query}`),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageMeta title="Users" />
      <PageHeader title="Users">Everyone with an academy account, newest first.</PageHeader>
      <FilterBar filters={filters} searchLabel="Search by name or email">
        <div className="w-40">
          <SelectField
            label="Role"
            placeholder="Any role"
            options={toOptions(USER_ROLES)}
            value={filters.params.get('role') ?? ''}
            onChange={(event) => filters.set('role', event.target.value)}
          />
        </div>
        <div className="w-40">
          <SelectField
            label="Status"
            placeholder="Any status"
            options={toOptions(USER_STATUSES)}
            value={filters.params.get('status') ?? ''}
            onChange={(event) => filters.set('status', event.target.value)}
          />
        </div>
      </FilterBar>
      <QueryView query={users} lines={6}>
        {(data) => (
          <>
            {data.items.length > 0 ? (
              <Table
                label="Users"
                columns={['Name', 'Email', 'Role', 'Status', 'Joined', 'Access']}
              >
                {data.items.map((user) => (
                  <tr key={user.id}>
                    <th scope="row">{user.displayName}</th>
                    <td className="wrap-anywhere">{user.email}</td>
                    <td>
                      <Badge>{formatEnum(user.role)}</Badge>
                    </td>
                    <td>
                      {user.status === 'ACTIVE' ? 'Active' : <Badge tone="danger">Suspended</Badge>}
                    </td>
                    <td className="whitespace-nowrap">{formatDate(user.createdAt)}</td>
                    <td>
                      {user.id === me?.id ? (
                        <span className="text-muted">You</span>
                      ) : (
                        <Button
                          variant="secondary"
                          aria-label={`Change access for ${user.email}`}
                          onClick={() => setEditing(user)}
                        >
                          Change
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </Table>
            ) : (
              <p className="text-muted">Nobody matches these filters.</p>
            )}
            <Pagination
              data={data}
              noun="user"
              onPage={(page) => filters.set('page', String(page))}
            />
          </>
        )}
      </QueryView>
      {editing && <AccessDialog user={editing} onClose={() => setEditing(undefined)} />}
    </>
  );
}
