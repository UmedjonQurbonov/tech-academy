import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { EventList } from './event-list.tsx';
import { useMyEvents } from './queries.ts';
import { text } from '../../i18n/index.ts';

const t = text.events.mine;

export function MyEventsPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <QueryView query={useMyEvents()} lines={6}>
        {({ upcoming, past }) => (
          <div className="space-y-14">
            <section>
              <h2 className="mb-5 text-h3">{t.upcoming}</h2>
              {upcoming.length > 0 ? (
                <EventList events={upcoming} />
              ) : (
                <EmptyState title={t.none}>
                  <p>{t.noneBody}</p>
                  <ButtonLink to="/events">{t.see}</ButtonLink>
                </EmptyState>
              )}
            </section>
            {past.length > 0 && (
              <section>
                <h2 className="mb-5 text-h3">{text.events.periods.past}</h2>
                <EventList events={past} />
              </section>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
