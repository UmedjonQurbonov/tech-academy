import type { EventCard } from '@wta/shared';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { text } from '../../i18n/index.ts';
import { countOf, formatEnum } from '../../lib/format.ts';
import { EventStart } from './event-time.tsx';

const LOW_SEATS = 5;

interface EventListProps {
  events: EventCard[];
  /** Text of the button on events that can still be joined. */
  action?: string;
  /** For a narrower place than the whole page. */
  compact?: boolean;
}

export function EventList({ events, action = text.events.view, compact }: EventListProps) {
  return (
    <ul className={`grid gap-6 sm:grid-cols-2 ${compact ? '' : 'lg:grid-cols-3'}`}>
      {events.map((event) => {
        const isFull = event.seatsLeft === 0;
        const label = event.status === 'CANCELLED' || isFull ? text.events.view : action;
        return (
          <li
            key={event.id}
            className="flex flex-col rounded-card border border-line bg-white p-6 transition-colors hover:border-primary"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <EventStart event={event} />
              <span className="flex flex-wrap gap-2">
                {event.status === 'CANCELLED' && (
                  <Badge tone="danger">{text.common.cancelled}</Badge>
                )}
                <Badge>{event.book ? text.books.name : formatEnum(event.type)}</Badge>
                {event.isDemo && <Badge tone="dark">{text.common.demo}</Badge>}
              </span>
            </div>
            <h3 className="mt-5 text-h4">{event.title}</h3>
            <p className="mt-2 text-sm text-muted">{event.summary}</p>
            <p className="mt-4 mb-6 text-sm font-medium wrap-anywhere">
              {event.isOnline ? text.events.online : event.place}
              {event.seatsLeft !== null &&
                event.seatsLeft <= LOW_SEATS &&
                ` • ${isFull ? text.events.noSeats : text.events.seatsLeft(countOf(event.seatsLeft, text.common.units.seat))}`}
            </p>
            <ButtonLink
              to={`/events/${event.slug}`}
              variant="secondary"
              className="mt-auto w-full"
              aria-label={`${label}: ${event.title}`}
            >
              {label}
            </ButtonLink>
          </li>
        );
      })}
    </ul>
  );
}
