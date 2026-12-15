import type { EventCard } from '@wta/shared';
import { Link } from 'react-router';
import { Badge } from '../../components/ui/badge.tsx';
import { formatEnum, plural } from '../../lib/format.ts';
import { EventDay, EventTime } from './event-time.tsx';

const LOW_SEATS = 5;

export function EventList({ events }: { events: EventCard[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {events.map((event) => (
        <li key={event.id} className="group relative flex flex-col gap-5 py-7 sm:flex-row sm:gap-8">
          <EventDay event={event} />
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-semibold">
              <Link
                to={`/events/${event.slug}`}
                className="decoration-rose decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
              >
                {event.title}
              </Link>
            </h3>
            <p className="mt-2 max-w-2xl">{event.summary}</p>
            <div className="mt-3 text-sm">
              <EventTime event={event} />
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
              {event.status === 'CANCELLED' && <Badge tone="danger">Cancelled</Badge>}
              {event.isDemo && <Badge>Demo</Badge>}
              <span>{formatEnum(event.type)}</span>
              <span className="wrap-anywhere">{event.isOnline ? 'Online' : event.place}</span>
              {event.seatsLeft !== null && event.seatsLeft <= LOW_SEATS && (
                <span>
                  {event.seatsLeft === 0
                    ? 'No seats left'
                    : `${plural(event.seatsLeft, 'seat')} left`}
                </span>
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
