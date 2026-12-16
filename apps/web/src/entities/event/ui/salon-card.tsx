import type { EventCard } from '@wta/shared';
import { text } from '@/shared/i18n';
import { ActionLink, Badge } from '@/shared/ui';
import { EventStart } from './event-time.tsx';

const t = text.books;

/** The next meeting about a book. */
export function SalonCard({ event }: { event: EventCard | null }) {
  return (
    <section className="flex-1 rounded-panel bg-lilac/45 p-6">
      {event ? (
        <>
          <EventStart event={event} />
          <h2 className="mt-3 text-h4">{event.title}</h2>
          <p className="mt-2 mb-4 text-sm text-muted">{event.summary}</p>
          {event.isDemo && (
            <p className="mb-4">
              <Badge tone="dark">{text.common.demo}</Badge>
            </p>
          )}
          <ActionLink to={`/events/${event.slug}`}>{t.reserve}</ActionLink>
        </>
      ) : (
        <>
          <p className="eyebrow mb-3">{t.salon}</p>
          <h2 className="text-h4">{t.noSalon}</h2>
          <p className="mt-2 mb-4 text-sm text-muted">{t.noSalonBody}</p>
          <ActionLink to="/events">{t.seeEvents}</ActionLink>
        </>
      )}
    </section>
  );
}
