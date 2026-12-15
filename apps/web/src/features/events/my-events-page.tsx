import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { EventList } from './event-list.tsx';
import { useMyEvents } from './queries.ts';

export function MyEventsPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title="My events" />
      <PageHeader title="My events">
        We write to you if the time or place changes, or if an event is cancelled.
      </PageHeader>
      <QueryView query={useMyEvents()} lines={6}>
        {({ upcoming, past }) => (
          <div className="space-y-14">
            <section>
              <h2 className="mb-5 text-2xl font-medium">Coming up</h2>
              {upcoming.length > 0 ? (
                <EventList events={upcoming} />
              ) : (
                <EmptyState title="Nothing planned yet">
                  <p>Choose an event and register. It will appear here.</p>
                  <ButtonLink to="/events">See events</ButtonLink>
                </EmptyState>
              )}
            </section>
            {past.length > 0 && (
              <section>
                <h2 className="mb-5 text-2xl font-medium">Past events</h2>
                <EventList events={past} />
              </section>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
