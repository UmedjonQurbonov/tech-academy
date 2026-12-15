import type { CourseSort } from '@wta/shared';
import { COURSE_FORMATS, COURSE_LEVELS, PUBLIC_PAGES } from '@wta/shared';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { formatEnum } from '../../lib/format.ts';
import { CourseGrid } from './course-card.tsx';
import { useCareerPaths, useCourses } from './queries.ts';

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: formatEnum(value) }));

const durations = [
  { value: 'short', label: 'Under 2 hours' },
  { value: 'medium', label: '2 to 10 hours' },
  { value: 'long', label: 'Over 10 hours' },
];

const sorts: { value: CourseSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'title', label: 'By title' },
  { value: 'shortest', label: 'Shortest first' },
];

/** Filters live in the address, so a filtered catalogue can be bookmarked and shared. */
export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const courses = useCourses(params);
  const paths = useCareerPaths();

  function setFilter(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next, { preventScrollReset: name !== 'page' });
  }

  const select = (name: string) => ({
    value: params.get(name) ?? '',
    onChange: (event: { target: { value: string } }) => setFilter(name, event.target.value),
  });

  return (
    <div className="container-page py-12">
      <PageMeta {...PUBLIC_PAGES['/courses']} />
      <PageHeader title="Courses">
        Small steps, clear explanations and something to try in every course.
      </PageHeader>

      <search className="mb-10 block rounded-card border border-line bg-white p-5 sm:p-6">
        <form
          // Resets the field when the address changes, for example with the Back button.
          key={params.get('search')}
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get('search');
            setFilter('search', typeof value === 'string' ? value.trim() : '');
          }}
        >
          <div className="min-w-48 flex-1">
            <TextField
              label="Search courses"
              name="search"
              type="search"
              maxLength={100}
              defaultValue={params.get('search') ?? ''}
            />
          </div>
          <Button type="submit" className="min-h-12">
            <Search className="size-4" aria-hidden />
            Search
          </Button>
        </form>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <SelectField
            label="Career path"
            placeholder="All paths"
            options={(paths.data ?? []).map((p) => ({ value: p.slug, label: p.title }))}
            {...select('path')}
          />
          <SelectField
            label="Level"
            placeholder="Any level"
            options={toOptions(COURSE_LEVELS)}
            {...select('level')}
          />
          <SelectField
            label="Length"
            placeholder="Any length"
            options={durations}
            {...select('duration')}
          />
          <SelectField
            label="Format"
            placeholder="Any format"
            options={toOptions(COURSE_FORMATS)}
            {...select('format')}
          />
          <SelectField
            label="Sort"
            options={sorts}
            {...select('sort')}
            value={params.get('sort') ?? 'newest'}
          />
        </div>
      </search>

      <h2 className="sr-only">Results</h2>
      <QueryView query={courses} lines={8}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <CourseGrid courses={data.items} />
              <Pagination
                data={data}
                noun="course"
                onPage={(page) => setFilter('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No courses found">
              {params.size > 0 ? (
                <>
                  <p>Try another word or fewer filters.</p>
                  <Button variant="secondary" onClick={() => setParams({})}>
                    Clear all filters
                  </Button>
                </>
              ) : (
                <p>The first courses are being prepared. Come back soon.</p>
              )}
            </EmptyState>
          )
        }
      </QueryView>
    </div>
  );
}
