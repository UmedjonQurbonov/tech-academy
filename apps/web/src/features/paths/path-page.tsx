import type { CareerPathDetail } from '@wta/shared';
import { currentPathSlug } from '@wta/shared';
import { Navigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { CourseGrid } from '../courses/course-card.tsx';
import { useCareerPath } from '../courses/queries.ts';
import { text, translate } from '../../i18n/index.ts';

const t = text.paths;

function PathView({ path }: { path: CareerPathDetail }) {
  return (
    <>
      <PageMeta title={translate(path.title)} description={translate(path.summary)} />
      <p className="text-sm">
        <TextLink to="/paths">{t.all}</TextLink>
      </p>
      <h1 className="mt-3 text-h1">{translate(path.title)}</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">{translate(path.summary)}</p>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <Markdown>{translate(path.description)}</Markdown>
        <section className="rounded-card bg-lilac p-7">
          <h2 className="text-h4">{t.skills}</h2>
          <ul className="mt-4 space-y-2">
            {path.skills.map((skill) => (
              <li key={skill}>{translate(skill)}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-14">
        <h2 className="text-h3">{t.week}</h2>
        <ul className="mt-6 grid gap-x-12 border-t border-line sm:grid-cols-2">
          {path.tasks.map((task) => (
            <li key={task} className="border-b border-line py-4">
              {translate(task)}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-h3">{t.begin}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {path.steps.map((step, index) => (
            <li key={step} className="rounded-card border border-line bg-white p-6">
              <span className="mono text-primary" aria-hidden>
                0{index + 1}
              </span>
              <p className="mt-3 font-semibold">{translate(step)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="mb-6 text-h3">{t.courses}</h2>
        {path.courses.length > 0 ? (
          <CourseGrid courses={path.courses} />
        ) : (
          <p className="text-muted">
            {t.noCourses} <TextLink to="/courses">{t.seeCourses}</TextLink>
          </p>
        )}
      </section>
    </>
  );
}

export function PathPage() {
  const { slug = '' } = useParams();
  const current = currentPathSlug(slug);
  const path = useCareerPath(current);
  if (current !== slug) return <Navigate to={`/paths/${current}`} replace />;
  if (isNotFound(path.error)) return <NotFoundPage />;
  return (
    <div className="container-page py-12">
      <QueryView query={path} lines={8}>
        {(data) => <PathView path={data} />}
      </QueryView>
    </div>
  );
}
