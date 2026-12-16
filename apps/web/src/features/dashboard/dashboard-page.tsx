import type { SessionUser } from '@wta/shared';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { PathsSummary } from '../assessment/paths-summary.tsx';
import { useSession } from '../auth/session.ts';
import { useBookmarks } from '../bookmarks/queries.ts';
import { useMyReading } from '../books/queries.ts';
import { ReadingList } from '../books/reading-list.tsx';
import { MyCohorts } from '../cohorts/my-cohorts.tsx';
import { EventList } from '../events/event-list.tsx';
import { useMyEvents } from '../events/queries.ts';
import { MyCourses } from '../learning/my-courses.tsx';
import { useMyCourses } from '../learning/queries.ts';

const SHOWN = 4;

/** Events and saved items take space only when there are some. Their tabs are always there. */
function ComingUp() {
  const upcoming = useMyEvents().data?.upcoming ?? [];
  if (upcoming.length === 0) return null;
  return (
    <section>
      <h2 className="mb-5 text-h4">Registered Events</h2>
      <EventList compact events={upcoming.slice(0, SHOWN)} />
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
  if (!data || data.courses.length + data.jobs.length + data.books.length === 0) return null;
  const items = [
    ...data.courses.map(({ slug, title }) => ({ to: `/courses/${slug}`, title })),
    ...data.books.map(({ slug, title }) => ({ to: `/reading-room/${slug}`, title })),
    ...data.jobs.map(({ slug, title }) => ({ to: `/career-center/jobs/${slug}`, title })),
  ];
  return (
    <Card aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="mb-4 text-h4">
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

/** Books the student is reading now. Finished ones stay on their own pages. */
function Reading() {
  const open = (useMyReading().data ?? []).filter(({ finishedAt }) => !finishedAt);
  if (open.length === 0) return null;
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-h4">{text.books.yourReading}</h2>
        <ActionLink to="/reading-room">{text.books.name}</ActionLink>
      </div>
      <Card>
        <ReadingList items={open.slice(0, SHOWN)} />
      </Card>
    </section>
  );
}

function MentorCard() {
  const t = text.mentor;
  return (
    <section
      aria-labelledby="mentor-heading"
      className="on-dark rounded-card bg-ink p-6 text-lilac-text"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-primary-deep text-lilac-bright"
        >
          <Icon name="wand_stars" className="size-4" />
        </span>
        <h2 id="mentor-heading" className="text-h4 text-white">
          {text.footer.mentor}
        </h2>
      </div>
      <p className="mt-4 mb-5 text-sm">{t.cardBody}</p>
      <ButtonLink to="/mentor" variant="light" className="w-full">
        {t.talk}
        <Icon name="arrow_forward" className="size-4" />
      </ButtonLink>
    </section>
  );
}

function Welcome({ user }: { user: SessionUser }) {
  const courses = useMyCourses().data;
  const saved = useBookmarks().data;
  const events = useMyEvents().data;
  const progress = (courses ?? []).map(({ completedLessons, course }) =>
    course.lessonCount ? completedLessons / course.lessonCount : 0,
  );
  const average = progress.reduce((sum, value) => sum + value, 0) / (progress.length || 1);
  const facts = [
    [courses && progress.filter((value) => value < 1).length, 'Active Courses'],
    [courses && `${Math.round(average * 100)}%`, 'Avg. Progress'],
    [saved && saved.courses.length + saved.jobs.length + saved.books.length, 'Saved Items'],
    [events?.upcoming.length, 'Upcoming Events'],
  ] as const;
  return (
    <header className="flex flex-col gap-x-10 gap-y-8 rounded-panel border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-5">
        <Avatar name={user.displayName} size="lg" />
        <div className="min-w-0">
          <p className="eyebrow mb-2">Student dashboard</p>
          <h1 className="text-h3 wrap-anywhere">Welcome back, {user.displayName}.</h1>
          {user.bio && <p className="mt-2 text-sm whitespace-pre-line wrap-anywhere">{user.bio}</p>}
          <p className="mt-1 text-sm text-muted">
            Member since {formatDate(user.createdAt)}
            {user.role !== 'STUDENT' && `, ${formatEnum(user.role).toLowerCase()}`}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-line sm:grid-cols-4 lg:border-l lg:pl-10">
        {facts.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-xs text-muted">{label}</dt>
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
      <PageMeta title="Dashboard" />
      <Welcome user={user} />
      <div className="grid items-start gap-x-8 gap-y-12 lg:grid-cols-[800fr_384fr]">
        <div className="min-w-0 space-y-12">
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-h4">Enrolled Courses</h2>
              <ActionLink to="/courses">Browse Catalog</ActionLink>
            </div>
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
          <MyCohorts />
          <Reading />
          <ComingUp />
        </div>
        <div className="space-y-6">
          <PathsSummary />
          <MentorCard />
          <SavedItems />
        </div>
      </div>
    </div>
  );
}
