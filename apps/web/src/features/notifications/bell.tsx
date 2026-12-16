import { Link } from 'react-router';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { useNotifications } from './queries.ts';

const t = text.dashboard.notifications;
const MOST = 99;

/** For signed-in visitors only. */
export function NotificationBell({ className }: { className: string }) {
  const unread = useNotifications().data?.unread ?? 0;
  return (
    <Link
      to="/dashboard/notifications"
      aria-label={unread ? `${t.title}, ${t.unreadCount(unread)}` : t.title}
      className={`relative size-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:text-ink ${className}`}
    >
      <Icon name="notifications" className="size-6" />
      {unread > 0 && (
        <span
          aria-hidden
          className="absolute top-0.5 right-0 min-w-5 rounded-full bg-pink px-1 text-center text-xs leading-5 font-semibold text-ink"
        >
          {unread > MOST ? `${MOST}+` : unread}
        </span>
      )}
    </Link>
  );
}
