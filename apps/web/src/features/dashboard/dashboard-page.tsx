import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { formatDate, formatRole } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';

export function DashboardPage() {
  const user = useSession().data?.user;
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title="Dashboard" />
      <PageHeader title={`Hello, ${user.displayName}`}>
        This is your space in the academy. Your courses will appear here when the catalogue opens.
      </PageHeader>
      <Card className="max-w-2xl" aria-labelledby="account-heading">
        <h2 id="account-heading" className="text-2xl font-medium">
          Your account
        </h2>
        <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Email</dt>
            <dd className="font-medium break-words">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Member since</dt>
            <dd className="font-medium">{formatDate(user.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Role</dt>
            <dd>
              <Badge>{formatRole(user.role)}</Badge>
            </dd>
          </div>
        </dl>
        <p className="mt-8 border-t border-line pt-6 whitespace-pre-line">
          {user.bio || (
            <span className="text-muted">You have not written anything about yourself yet.</span>
          )}
        </p>
        <ButtonLink to="/dashboard/profile" variant="secondary" className="mt-6">
          Edit profile
        </ButtonLink>
      </Card>
    </div>
  );
}
