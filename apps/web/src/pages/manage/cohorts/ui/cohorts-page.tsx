import { COHORT_STATUSES } from '@wta/shared';
import { StatusBadge, useManagedItems } from '@/entities/managed-item';
import { formatEnum, formatShortDay, toOptions, useFilters } from '@/shared/lib';
import {
  Badge,
  EmptyState,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  SelectField,
  Table,
  TextLink,
} from '@/shared/ui';

export function CohortsPage() {
  const filters = useFilters();
  const cohorts = useManagedItems('cohorts', filters.params.toString());
  return (
    <>
      <PageMeta title="Manage cohorts" />
      <PageHeader title="Cohorts">
        The latest first day comes first. To plan a new cohort, open its course.
      </PageHeader>
      <div className="mb-6 w-44">
        <SelectField
          label="Status"
          placeholder="Any status"
          options={toOptions(COHORT_STATUSES)}
          {...filters.select('status')}
        />
      </div>
      <QueryView query={cohorts} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table
                label="Cohorts"
                columns={['Course', 'First day', 'Language', 'Status', 'Places', 'Waiting']}
              >
                {data.items.map((cohort) => (
                  <tr key={cohort.id}>
                    <th scope="row">
                      <TextLink to={`/admin/cohorts/${cohort.id}`}>{cohort.course.title}</TextLink>
                      {cohort.course.isDemo && (
                        <span className="ml-2">
                          <Badge>Demo</Badge>
                        </span>
                      )}
                    </th>
                    <td className="whitespace-nowrap">{formatShortDay(cohort.startsOn)}</td>
                    <td>{formatEnum(cohort.language)}</td>
                    <td>
                      <StatusBadge status={cohort.status} />
                    </td>
                    <td className="whitespace-nowrap">
                      {cohort.approvedCount}
                      {cohort.capacity !== null && ` of ${cohort.capacity}`}
                    </td>
                    <td>{cohort.pendingCount}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="cohort"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No cohorts here">
              <p>
                {filters.params.size > 0
                  ? 'Nothing matches this filter.'
                  : 'Open one of your courses and plan a group with a first day.'}
              </p>
              <TextLink to="/admin/courses">Go to courses</TextLink>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
