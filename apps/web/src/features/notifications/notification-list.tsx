import type { Notification } from '@wta/shared';
import { Link } from 'react-router';
import { Button } from '../../components/ui/button.tsx';
import { text } from '../../i18n/index.ts';
import { formatAgo } from '../../lib/format.ts';
import { useMarkRead } from './queries.ts';

const t = text.dashboard.notifications;

export function NotificationList({ items }: { items: Notification[] }) {
  const markRead = useMarkRead();
  return (
    <ul className="space-y-2">
      {items.map(({ id, type, subject, link, isRead, createdAt }) => (
        <li
          key={id}
          className={`relative rounded-control px-4 py-3 text-sm ${isRead ? '' : 'bg-lilac/40'}`}
        >
          {!isRead && (
            <span aria-hidden className="absolute top-4.5 right-3 size-2 rounded-full bg-pink" />
          )}
          <Link
            to={link}
            className="block pr-4 wrap-anywhere underline-offset-4 hover:underline"
            onClick={() => {
              if (!isRead) markRead.mutate(id);
            }}
          >
            {t.types[type](subject)}
            {!isRead && <span className="sr-only"> ({t.unread})</span>}
          </Link>
          <span className="mt-1 block text-xs text-muted">{formatAgo(createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}

export function MarkAllRead({ unread }: { unread: number }) {
  const markRead = useMarkRead();
  if (unread === 0) return null;
  return (
    <Button
      variant="secondary"
      size="small"
      pending={markRead.isPending}
      onClick={() => markRead.mutate(undefined)}
    >
      {t.markAll}
    </Button>
  );
}
