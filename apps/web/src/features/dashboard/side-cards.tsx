import { Link } from 'react-router';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { formatAgo } from '../../lib/format.ts';
import { useBookmarks } from '../bookmarks/queries.ts';
import { MarkAllRead, NotificationList } from '../notifications/notification-list.tsx';
import { useNotifications } from '../notifications/queries.ts';
import { useActivity } from './queries.ts';

const t = text.dashboard;
const SHOWN = 4;

export function NotificationsCard() {
  const { data } = useNotifications();
  if (!data || data.total === 0) return null;
  return (
    <Card aria-labelledby="notifications-heading">
      <div className="mb-4 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h2 id="notifications-heading" className="text-h4">
          {t.notifications.title}
        </h2>
        <MarkAllRead unread={data.unread} />
      </div>
      <NotificationList items={data.items.slice(0, SHOWN)} />
      <p className="mt-4">
        <ActionLink to="/dashboard/notifications">{t.notifications.all}</ActionLink>
      </p>
    </Card>
  );
}

/** Courses and jobs. Saved books have a section of their own. */
export function SavedItems() {
  const { data } = useBookmarks();
  const items = [
    ...(data?.courses ?? []).map(({ slug, title }) => ({ to: `/courses/${slug}`, title })),
    ...(data?.jobs ?? []).map(({ slug, title }) => ({ to: `/career-center/jobs/${slug}`, title })),
  ];
  if (items.length === 0) return null;
  return (
    <Card aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="mb-4 text-h4">
        {t.saved}
      </h2>
      <ul className="divide-y divide-line">
        {items.slice(0, SHOWN).map(({ to, title }) => (
          <li key={to} className="py-3 first:pt-0">
            <TextLink to={to}>{title}</TextLink>
          </li>
        ))}
      </ul>
      <ButtonLink to="/dashboard/bookmarks" variant="secondary" className="mt-3">
        {t.seeSaved}
      </ButtonLink>
    </Card>
  );
}

export function MentorCard() {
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
      <p className="mt-4 mb-5 text-sm">{text.mentor.cardBody}</p>
      <ButtonLink to="/mentor" variant="light" className="w-full">
        {text.mentor.talk}
        <Icon name="arrow_forward" className="size-4" />
      </ButtonLink>
    </section>
  );
}

export function RecentActivity() {
  const recent = useActivity().data?.recent ?? [];
  if (recent.length === 0) return null;
  return (
    <Card aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="mb-4 text-h4">
        {t.activity.title}
      </h2>
      <ul className="divide-y divide-line text-sm">
        {recent.map(({ type, subject, link, at }) => (
          <li
            key={`${type}-${at}`}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
          >
            <Link to={link} className="min-w-0 wrap-anywhere underline-offset-4 hover:underline">
              {t.activity.types[type]} {subject && <strong>{subject}</strong>}
            </Link>
            <span className="text-xs text-muted">{formatAgo(at)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
