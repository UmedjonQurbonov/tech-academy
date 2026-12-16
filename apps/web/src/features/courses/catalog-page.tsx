import { COURSE_FORMATS, COURSE_LEVELS, COURSE_SORTS, currentPathSlug } from '@wta/shared';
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
import { text, translate } from '../../i18n/index.ts';
import { toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { CourseGrid } from './course-card.tsx';
import { useCareerPaths, useCourses } from './queries.ts';
import { publicPage } from '../../i18n/pages.ts';

const t = text.catalog;

const durations = [
  { value: 'short', label: t.lengths.short },
  { value: 'medium', label: t.lengths.medium },
  { value: 'long', label: t.lengths.long },
];

const sorts = COURSE_SORTS.map((value) => ({ value, label: t.sorts[value] }));

/** Filters live in the address, so a filtered catalogue can be bookmarked and shared. */
export function CatalogPage() {
  const filters = useFilters();
  const { params, select } = filters;
  const courses = useCourses(params);
  const paths = useCareerPaths();
  const { key, ...form } = filters.form('search');

  return (
    <div className="container-page py-16">
      <PageMeta {...publicPage('/courses')} />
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
          label={text.common.careerPath}
          all={text.programs.all}
          options={(paths.data ?? []).map((path) => ({
            value: path.slug,
            label: translate(path.title),
          }))}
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
            <Button type="submit" aria-label={text.common.search} className="px-4">
              <Icon name="search" />
            </Button>
          </form>
          <SelectField
            label={text.common.level}
            placeholder={text.common.anyLevel}
            options={toOptions(COURSE_LEVELS)}
            {...select('level')}
          />
          <SelectField
            label={t.length}
            placeholder={t.anyLength}
            options={durations}
            {...select('duration')}
          />
          <SelectField
            label={t.format}
            placeholder={t.anyFormat}
            options={toOptions(COURSE_FORMATS)}
            {...select('format')}
          />
          <SelectField label={t.sort} options={sorts} {...select('sort', 'newest')} />
        </div>
      </search>

      <h2 className="sr-only">{text.common.results}</h2>
      <QueryView query={courses} lines={8}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <CourseGrid courses={data.items} />
              <Pagination
                data={data}
                noun={text.common.units.course}
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title={t.none}>
              {params.size > 0 ? (
                <>
                  <p>{text.common.fewerFilters}</p>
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
