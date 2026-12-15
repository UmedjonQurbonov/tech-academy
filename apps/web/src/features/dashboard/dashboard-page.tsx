import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { PathsSummary } from '../assessment/paths-summary.tsx';
import { useSession } from '../auth/session.ts';
import { MyCourses } from '../learning/my-courses.tsx';
import { useMyCourses } from '../learning/queries.ts';

const SHOWN = 3;

export function DashboardPage() {
  const user = useSession().data?.user;
  const courses = useMyCourses();
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title="Dashboard" />
      <PageHeader title={`Hello, ${user.displayName}`}>Pick up where you left off.</PageHeader>
      <div className="grid items-start gap-12 lg:grid-cols-[1.9fr_1fr]">
        <section>
          <h2 className="mb-5 text-2xl font-medium">Your learning</h2>
          <QueryView query={courses} lines={6}>
            {(items) => (
              <>
                <MyCourses items={items.slice(0, SHOWN)} />
                {items.length > SHOWN && (
                  <p className="mt-5">
                    <TextLink to="/dashboard/courses">See all {items.length} courses</TextLink>
                  </p>
                )}
              </>
            )}
          </QueryView>
        </section>
        <div className="space-y-6">
          <PathsSummary />
          <Card aria-labelledby="account-heading">
            <h2 id="account-heading" className="text-2xl font-medium">
              Your account
            </h2>
            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-muted">Email</dt>
                <dd className="font-medium wrap-anywhere">{user.email}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Member since</dt>
                <dd className="font-medium">{formatDate(user.createdAt)}</dd>
              </div>
              {user.role !== 'STUDENT' && (
                <div>
                  <dt className="text-sm text-muted">Role</dt>
                  <dd>
                    <Badge>{formatEnum(user.role)}</Badge>
                  </dd>
                </div>
              )}
            </dl>
            {user.bio && (
              <p className="mt-5 border-t border-line pt-5 whitespace-pre-line">{user.bio}</p>
            )}
            <ButtonLink to="/dashboard/profile" variant="secondary" className="mt-6">
              Edit profile
            </ButtonLink>
          </Card>
        </div>
      </div>
    </div>
  );
}
