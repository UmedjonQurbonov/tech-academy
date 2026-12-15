import { EVENT_TYPES, PUBLIC_PAGES } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Button } from '../../components/ui/button.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { EventList } from './event-list.tsx';
import { useEvents } from './queries.ts';

const periods = [
  { value: 'upcoming', label: 'All upcoming' },
  { value: 'week', label: 'Next 7 days' },
  { value: 'month', label: 'Next 30 days' },
  { value: 'past', label: 'Past events' },
];
const places = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'In person' },
];

export function EventsPage() {
  const filters = useFilters();
  const events = useEvents(filters.params);
  return (
    <div className="container-page py-12">
      <PageMeta {...PUBLIC_PAGES['/events']} />
      <PageHeader eyebrow={text.home.events.eyebrow} title={text.home.events.title}>
        Workshops, webinars and meetups. Come to learn something or simply to meet others.
      </PageHeader>
      <search className="mb-10 grid gap-4 rounded-card border border-line bg-white p-5 sm:grid-cols-3 sm:p-6">
        <SelectField label="When" options={periods} {...filters.select('when', 'upcoming')} />
        <SelectField
          label="Type"
          placeholder="Any type"
          options={toOptions(EVENT_TYPES)}
          {...filters.select('type')}
        />
        <SelectField
          label="Place"
          placeholder="Online and in person"
          options={places}
          {...filters.select('place')}
        />
      </search>
      <h2 className="sr-only">Results</h2>
      <QueryView query={events} lines={8}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <EventList
                events={data.items}
                action={filters.params.get('when') === 'past' ? undefined : text.events.register}
              />
              <Pagination
                data={data}
                noun="event"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No events found">
              {filters.params.size > 0 ? (
                <>
                  <p>Try another period or fewer filters.</p>
                  <Button variant="secondary" onClick={filters.clear}>
                    Clear all filters
                  </Button>
                </>
              ) : (
                <p>Nothing is planned at the moment. Come back soon.</p>
              )}
            </EmptyState>
          )
        }
      </QueryView>
    </div>
  );
}
