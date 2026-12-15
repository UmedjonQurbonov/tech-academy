import { JOB_STATUSES } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Table } from '../../components/shared/table.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDay, toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { FilterBar } from './filters.tsx';
import { useManagedItems } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';

export function JobsPage() {
  const filters = useFilters();
  const jobs = useManagedItems('jobs', filters.params.toString());
  return (
    <>
      <PageMeta title="Manage jobs" />
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title="Jobs">Positions in the Career Center and their applications.</PageHeader>
        <ButtonLink to="/admin/jobs/new" className="mb-8">
          New job
        </ButtonLink>
      </div>
      <FilterBar filters={filters} searchLabel="Search by title or employer">
        <div className="w-44">
          <SelectField
            label="Status"
            placeholder="Any status"
            options={toOptions(JOB_STATUSES)}
            {...filters.select('status')}
          />
        </div>
      </FilterBar>
      <QueryView query={jobs} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table
                label="Jobs"
                columns={['Title', 'Employer', 'Status', 'Last day to apply', 'Applications']}
              >
                {data.items.map((job) => (
                  <tr key={job.id}>
                    <th scope="row">
                      <TextLink to={`/admin/jobs/${job.id}`}>{job.title}</TextLink>
                      {job.isDemo && (
                        <span className="ml-2">
                          <Badge>Demo</Badge>
                        </span>
                      )}
                    </th>
                    <td>{job.company}</td>
                    <td>
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="whitespace-nowrap">
                      {job.closesOn ? formatDay(job.closesOn) : 'Not set'}
                    </td>
                    <td>{job.applicationCount}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="job"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No jobs here">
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
