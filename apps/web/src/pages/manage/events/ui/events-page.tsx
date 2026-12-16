import { EVENT_STATUSES } from '@wta/shared';
import { formatStart } from '@/entities/event';
import { StatusBadge, useManagedItems } from '@/entities/managed-item';
import { toOptions, useFilters } from '@/shared/lib';
import {
  Badge,
  ButtonLink,
  EmptyState,
  FilterBar,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  SelectField,
  Table,
  TextLink,
} from '@/shared/ui';

export function EventsPage() {
  const filters = useFilters();
  const events = useManagedItems('events', filters.params.toString());
  return (
    <>
      <PageMeta title="Manage events" />
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title="Events">Workshops, webinars and meetups, latest first.</PageHeader>
        <ButtonLink to="/admin/events/new" className="mb-8">
          New event
        </ButtonLink>
      </div>
      <FilterBar filters={filters} searchLabel="Search by title">
        <div className="w-44">
          <SelectField
            label="Status"
            placeholder="Any status"
            options={toOptions(EVENT_STATUSES)}
            {...filters.select('status')}
          />
        </div>
      </FilterBar>
      <QueryView query={events} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table label="Events" columns={['Title', 'Status', 'Starts', 'Registered']}>
                {data.items.map((event) => (
                  <tr key={event.id}>
                    <th scope="row">
                      <TextLink to={`/admin/events/${event.id}`}>{event.title}</TextLink>
                      {event.isDemo && (
                        <span className="ml-2">
                          <Badge>Demo</Badge>
                        </span>
                      )}
                    </th>
                    <td>
                      <StatusBadge status={event.status} />
                    </td>
                    <td>{formatStart(event)}</td>
                    <td className="whitespace-nowrap">
                      {event.registrationCount}
                      {event.capacity !== null && ` of ${event.capacity}`}
                    </td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="event"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No events here">
              <p>
                {filters.params.size > 0
                  ? 'Nothing matches these filters.'
                  : 'Create a draft. Visitors will see it only after you publish it.'}
              </p>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
