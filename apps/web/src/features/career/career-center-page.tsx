import { JOB_LEVELS, JOB_TYPES, JOB_WORKPLACES, PUBLIC_PAGES } from '@wta/shared';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { guidePaths } from './guide-paths.ts';
import { JobList } from './job-list.tsx';
import { useJobs } from './queries.ts';

function Guides() {
  return (
    <section className="border-t border-line bg-white">
      <div className="container-page py-16">
        <h2 className="text-2xl font-medium sm:text-3xl">Prepare for the next step</h2>
        <ul className="mt-8 grid gap-x-14 border-t border-line md:grid-cols-2">
          {guidePaths.map((path) => (
            <li key={path} className="group relative flex gap-6 border-b border-line py-6">
              <div className="flex-1">
                <h3 className="text-xl font-semibold">
                  <Link
                    to={path}
                    className="decoration-rose decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
                  >
                    {PUBLIC_PAGES[path].title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{PUBLIC_PAGES[path].description}</p>
              </div>
              <ArrowRight className="mt-1 size-5 shrink-0 text-violet" aria-hidden />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CareerCenterPage() {
  const filters = useFilters();
  const jobs = useJobs(filters.params);
  const paths = useCareerPaths();
  const { key, ...form } = filters.form('search', 'location');
  return (
    <>
      <div className="container-page py-12">
        <PageMeta {...PUBLIC_PAGES['/career-center']} />
        <PageHeader title="Career Center">
          Jobs and internships, and practical guides to getting one.
        </PageHeader>
        <search className="mb-10 block rounded-card border border-line bg-white p-5 sm:p-6">
          <form key={key} {...form} className="grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]">
            <TextField
              label="Job or employer"
              name="search"
              type="search"
              maxLength={100}
              defaultValue={filters.params.get('search') ?? ''}
            />
            <TextField
              label="City or country"
              name="location"
              type="search"
              maxLength={100}
              defaultValue={filters.params.get('location') ?? ''}
            />
            <Button type="submit" className="min-h-12">
              Search
            </Button>
          </form>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField
              label="Career path"
              placeholder="All paths"
              options={(paths.data ?? []).map((path) => ({ value: path.slug, label: path.title }))}
              {...filters.select('path')}
            />
            <SelectField
              label="Type"
              placeholder="Any type"
              options={toOptions(JOB_TYPES)}
              {...filters.select('type')}
            />
            <SelectField
              label="Level"
              placeholder="Any level"
              options={toOptions(JOB_LEVELS)}
              {...filters.select('level')}
            />
            <SelectField
              label="Workplace"
              placeholder="Any workplace"
              options={toOptions(JOB_WORKPLACES)}
              {...filters.select('workplace')}
            />
          </div>
        </search>
        <h2 className="mb-6 text-2xl font-medium">Open positions</h2>
        <QueryView query={jobs} lines={8}>
          {(data) =>
            data.items.length > 0 ? (
              <>
                <JobList jobs={data.items} />
                <Pagination
                  data={data}
                  noun="position"
                  onPage={(page) => filters.set('page', String(page))}
                />
              </>
            ) : (
              <EmptyState title="No positions found">
                {filters.params.size > 0 ? (
                  <>
                    <p>Try another word or fewer filters.</p>
                    <Button variant="secondary" onClick={filters.clear}>
                      Clear all filters
                    </Button>
                  </>
                ) : (
                  <p>There are no open positions right now. The guides below are always here.</p>
                )}
              </EmptyState>
            )
          }
        </QueryView>
      </div>
      <Guides />
    </>
  );
}
