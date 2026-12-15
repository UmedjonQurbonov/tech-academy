import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { PathsSummary } from '../assessment/paths-summary.tsx';
import { useSession } from '../auth/session.ts';
import { useBookmarks } from '../bookmarks/queries.ts';
import { EventList } from '../events/event-list.tsx';
import { useMyEvents } from '../events/queries.ts';
import { MyCourses } from '../learning/my-courses.tsx';
import { useMyCourses } from '../learning/queries.ts';

const SHOWN = 3;

/** Events and saved items take space only when there are some. Their tabs are always there. */
function ComingUp() {
  const upcoming = useMyEvents().data?.upcoming ?? [];
  if (upcoming.length === 0) return null;
  return (
    <section>
      <h2 className="mb-5 text-2xl font-medium">Your next events</h2>
      <EventList events={upcoming.slice(0, SHOWN)} />
      {upcoming.length > SHOWN && (
        <p className="mt-5">
          <TextLink to="/dashboard/events">See all {upcoming.length} events</TextLink>
        </p>
      )}
    </section>
  );
}

function SavedItems() {
  const { data } = useBookmarks();
  if (!data || data.courses.length + data.jobs.length === 0) return null;
  const items = [
    ...data.courses.map(({ slug, title }) => ({ to: `/courses/${slug}`, title })),
    ...data.jobs.map(({ slug, title }) => ({ to: `/career-center/jobs/${slug}`, title })),
  ];
  return (
    <Card aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="mb-4 text-2xl font-medium">
        Saved for later
      </h2>
      <ul className="divide-y divide-line">
        {items.slice(0, SHOWN).map(({ to, title }) => (
          <li key={to} className="py-3 first:pt-0">
            <TextLink to={to}>{title}</TextLink>
          </li>
        ))}
      </ul>
      <ButtonLink to="/dashboard/bookmarks" variant="secondary" className="mt-3">
        See everything saved
      </ButtonLink>
    </Card>
  );
}

export function DashboardPage() {
  const user = useSession().data?.user;
  const courses = useMyCourses();
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title="Dashboard" />
      <PageHeader title={`Hello, ${user.displayName}`}>Pick up where you left off.</PageHeader>
      <div className="grid items-start gap-12 lg:grid-cols-[1.9fr_1fr]">
        <div className="min-w-0 space-y-14">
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
          <ComingUp />
        </div>
        <div className="space-y-6">
          <PathsSummary />
          <SavedItems />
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
