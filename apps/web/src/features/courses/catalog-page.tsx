import type { CourseSort } from '@wta/shared';
import { COURSE_FORMATS, COURSE_LEVELS, currentPathSlug, PUBLIC_PAGES } from '@wta/shared';
import { Icon } from '../../components/ui/icon.tsx';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { Lines } from '../../components/shared/lines.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { FilterChips } from '../../components/ui/chips.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { CourseGrid } from './course-card.tsx';
import { useCareerPaths, useCourses } from './queries.ts';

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
  const filters = useFilters();
  const { params, select } = filters;
  const courses = useCourses(params);
  const paths = useCareerPaths();
  const { key, ...form } = filters.form('search');

  return (
    <div className="container-page py-16">
      <PageMeta {...PUBLIC_PAGES['/courses']} />
      <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow mb-4">{text.programs.eyebrow}</p>
          <h1 className="text-h1">
            <Lines>{text.programs.title}</Lines>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{text.programs.intro}</p>
        </div>
        <ButtonLink to="/discover" variant="secondary" className="self-start lg:self-auto">
          {text.programs.assessment}
        </ButtonLink>
      </header>

      <search className="mt-12 mb-8 block space-y-6 border-t border-line pt-8">
        <FilterChips
          label="Career path"
          all={text.programs.all}
          options={(paths.data ?? []).map((path) => ({ value: path.slug, label: path.title }))}
          value={currentPathSlug(params.get('path') ?? '')}
          onChange={(value) => filters.set('path', value)}
        />
        <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(4,1fr)]">
          <form key={key} {...form} className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
            <div className="flex-1">
              <TextField
                label={text.programs.search}
                name="search"
                type="search"
                maxLength={100}
                defaultValue={params.get('search') ?? ''}
              />
            </div>
            <Button type="submit" aria-label="Search" className="px-4">
              <Icon name="search" />
            </Button>
          </form>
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
          <SelectField label="Sort" options={sorts} {...select('sort', 'newest')} />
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
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No courses found">
              {params.size > 0 ? (
                <>
                  <p>Try another word or fewer filters.</p>
                  <Button variant="secondary" onClick={filters.clear}>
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
