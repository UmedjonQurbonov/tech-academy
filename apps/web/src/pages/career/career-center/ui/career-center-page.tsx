import { JOB_LEVELS, JOB_TYPES, JOB_WORKPLACES } from '@wta/shared';
import { Link } from 'react-router';
import { useCareerPaths } from '@/entities/career-path';
import { JobList } from '@/entities/job';
import { guidePaths } from '@/shared/config';
import { publicPage, text, translate } from '@/shared/i18n';
import { toOptions, useFilters } from '@/shared/lib';
import {
  Button,
  EmptyState,
  Icon,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  SelectField,
  TextField,
} from '@/shared/ui';
import { useJobs } from '../api/queries.ts';

const t = text.career;

function Guides() {
  return (
    <section className="border-t border-line bg-white">
      <div className="container-page py-16">
        <h2 className="text-h2">{t.guides}</h2>
        <ul className="mt-8 grid gap-x-14 border-t border-line md:grid-cols-2">
          {guidePaths.map((path) => (
            <li key={path} className="group relative flex gap-6 border-b border-line py-6">
              <div className="flex-1">
                <h3 className="text-h4">
                  <Link
                    to={path}
                    className="decoration-pink decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
                  >
                    {publicPage(path).title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{publicPage(path).description}</p>
              </div>
              <Icon name="arrow_forward" className="mt-1 size-5 text-primary" />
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
        <PageMeta {...publicPage('/career-center')} />
        <PageHeader title={t.title}>{t.lead}</PageHeader>
        <search className="mb-10 block rounded-card border border-line bg-white p-5 sm:p-6">
          <form key={key} {...form} className="grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]">
            <TextField
              label={t.search}
              name="search"
              type="search"
              maxLength={100}
              defaultValue={filters.params.get('search') ?? ''}
            />
            <TextField
              label={t.place}
              name="location"
              type="search"
              maxLength={100}
              defaultValue={filters.params.get('location') ?? ''}
            />
            <Button type="submit" className="min-h-12">
              {text.common.search}
            </Button>
          </form>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField
              label={text.common.careerPath}
              placeholder={t.allPaths}
              options={(paths.data ?? []).map((path) => ({
                value: path.slug,
                label: translate(path.title),
              }))}
              {...filters.select('path')}
            />
            <SelectField
              label={text.common.type}
              placeholder={text.common.anyType}
              options={toOptions(JOB_TYPES)}
              {...filters.select('type')}
            />
            <SelectField
              label={text.common.level}
              placeholder={text.common.anyLevel}
              options={toOptions(JOB_LEVELS)}
              {...filters.select('level')}
            />
            <SelectField
              label={t.workplace}
              placeholder={t.anyWorkplace}
              options={toOptions(JOB_WORKPLACES)}
              {...filters.select('workplace')}
            />
          </div>
        </search>
        <h2 className="mb-6 text-h3">{t.open}</h2>
        <QueryView query={jobs} lines={8}>
          {(data) =>
            data.items.length > 0 ? (
              <>
                <JobList jobs={data.items} />
                <Pagination
                  data={data}
                  noun={text.common.units.position}
                  onPage={(page) => filters.set('page', String(page))}
                />
              </>
            ) : (
              <EmptyState title={t.none}>
                {filters.params.size > 0 ? (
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
      <Guides />
    </>
  );
}
