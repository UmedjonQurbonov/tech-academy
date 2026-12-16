import { EVENT_PERIODS, EVENT_TYPES } from '@wta/shared';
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
import { publicPage } from '../../i18n/pages.ts';

const t = text.events;
const periods = EVENT_PERIODS.map((value) => ({ value, label: t.periods[value] }));
const places = [
  { value: 'online', label: t.online },
  { value: 'offline', label: t.inPerson },
];

export function EventsPage() {
  const filters = useFilters();
  const events = useEvents(filters.params);
  return (
    <div className="container-page py-12">
      <PageMeta {...publicPage('/events')} />
      <PageHeader eyebrow={text.home.events.eyebrow} title={text.home.events.title}>
        {t.lead}
      </PageHeader>
      <search className="mb-10 grid gap-4 rounded-card border border-line bg-white p-5 sm:grid-cols-3 sm:p-6">
        <SelectField label={t.when} options={periods} {...filters.select('when', 'upcoming')} />
        <SelectField
          label={text.common.type}
          placeholder={text.common.anyType}
          options={toOptions(EVENT_TYPES)}
          {...filters.select('type')}
        />
        <SelectField
          label={t.place}
          placeholder={t.anyPlace}
          options={places}
          {...filters.select('place')}
        />
      </search>
      <h2 className="sr-only">{text.common.results}</h2>
      <QueryView query={events} lines={8}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <EventList
                events={data.items}
                action={filters.params.get('when') === 'past' ? undefined : t.register}
              />
              <Pagination
                data={data}
                noun={text.common.units.event}
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title={t.none}>
              {filters.params.size > 0 ? (
                <>
                  <p>{t.noneBody}</p>
                  <Button variant="secondary" onClick={filters.clear}>
                    {text.common.clearFilters}
                  </Button>
                </>
              ) : (
                <p>{t.empty}</p>
              )}
            </EmptyState>
          )
        }
      </QueryView>
    </div>
  );
}
