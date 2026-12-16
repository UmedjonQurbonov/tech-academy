import type { SessionUser } from '@wta/shared';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { PathsSummary } from '../assessment/paths-summary.tsx';
import { useSession } from '../auth/session.ts';
import { useBookmarks } from '../bookmarks/queries.ts';
import { MyCohorts } from '../cohorts/my-cohorts.tsx';
import { EventList } from '../events/event-list.tsx';
import { useMyEvents } from '../events/queries.ts';
import { MyCourses } from '../learning/my-courses.tsx';
import { useMyCourses } from '../learning/queries.ts';
import { MyBooks } from './my-books.tsx';
import { useActivity } from './queries.ts';
import { MentorCard, NotificationsCard, RecentActivity, SavedItems } from './side-cards.tsx';

const t = text.dashboard;
const SHOWN = 4;

/** Takes space only when there are events. Their tab is always there. */
function ComingUp() {
  const upcoming = useMyEvents().data?.upcoming ?? [];
  if (upcoming.length === 0) return null;
  return (
    <section>
      <h2 className="mb-5 text-h4">{t.events}</h2>
      <EventList compact events={upcoming.slice(0, SHOWN)} />
      {upcoming.length > SHOWN && (
        <p className="mt-5">
          <TextLink to="/dashboard/events">{t.allEvents(upcoming.length)}</TextLink>
        </p>
      )}
    </section>
  );
}

function Welcome({ user }: { user: SessionUser }) {
  const courses = useMyCourses().data;
  const progress = (courses ?? []).map(({ completedLessons, course }) =>
    course.lessonCount ? completedLessons / course.lessonCount : 0,
  );
  const average = progress.reduce((sum, value) => sum + value, 0) / (progress.length || 1);
  const facts = [
    { label: t.facts.courses, value: courses && progress.filter((value) => value < 1).length },
    { label: t.facts.progress, value: courses && `${Math.round(average * 100)}%` },
    { label: t.facts.books, value: useBookmarks().data?.books.length },
    { label: t.facts.days, hint: t.facts.daysHint, value: useActivity().data?.studyDays },
  ];
  return (
    <header className="flex flex-col gap-x-10 gap-y-8 rounded-panel border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-5">
        <Avatar name={user.displayName} size="lg" />
        <div className="min-w-0">
          <p className="eyebrow mb-2">{t.eyebrow}</p>
          <h1 className="text-h3 wrap-anywhere">
            {t.welcome} {user.displayName}.
          </h1>
          {user.bio && <p className="mt-2 text-sm whitespace-pre-line wrap-anywhere">{user.bio}</p>}
          <p className="mt-1 text-sm text-muted">
            {t.since} {formatDate(user.createdAt)}
            {user.role !== 'STUDENT' && `, ${formatEnum(user.role).toLowerCase()}`}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-line sm:grid-cols-4 lg:border-l lg:pl-10">
        {facts.map(({ label, hint, value }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-xs text-muted">
              {label}
              {hint && <span className="block">{hint}</span>}
            </dt>
            <dd className="font-serif text-h3">{value ?? '–'}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

export function DashboardPage() {
  const user = useSession().data?.user;
  const courses = useMyCourses();
  if (!user) return null;
  return (
    <div className="container-page space-y-12 py-10">
      <PageMeta title={text.nav.dashboard} />
      <Welcome user={user} />
      <div className="grid items-start gap-x-8 gap-y-12 lg:grid-cols-[800fr_384fr]">
        <div className="min-w-0 space-y-12">
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-h4">{t.courses}</h2>
              <ActionLink to="/courses">{t.catalog}</ActionLink>
            </div>
            <QueryView query={courses} lines={6}>
              {(items) => (
                <>
                  <MyCourses items={items.slice(0, SHOWN)} />
                  {items.length > SHOWN && (
                    <p className="mt-5">
                      <TextLink to="/dashboard/courses">{t.allCourses(items.length)}</TextLink>
                    </p>
                  )}
                </>
              )}
            </QueryView>
          </section>
          <MyCohorts />
          <MyBooks />
          <ComingUp />
          <RecentActivity />
        </div>
        <div className="min-w-0 space-y-6">
          <MentorCard />
          <NotificationsCard />
          <PathsSummary />
          <SavedItems />
        </div>
      </div>
    </div>
  );
}
