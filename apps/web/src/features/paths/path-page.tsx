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

function PathView({ path }: { path: CareerPathDetail }) {
  return (
    <>
      <PageMeta title={path.title} description={path.summary} />
      <p className="text-sm">
        <TextLink to="/paths">All career paths</TextLink>
      </p>
      <h1 className="mt-3 text-h1">{path.title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">{path.summary}</p>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
        <Markdown>{path.description}</Markdown>
        <section className="rounded-card bg-lilac p-7">
          <h2 className="text-h4">Skills you would grow</h2>
          <ul className="mt-4 space-y-2">
            {path.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-14">
        <h2 className="text-h3">An ordinary week might include</h2>
        <ul className="mt-6 grid gap-x-12 border-t border-line sm:grid-cols-2">
          {path.tasks.map((task) => (
            <li key={task} className="border-b border-line py-4">
              {task}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-h3">Where to begin</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {path.steps.map((step, index) => (
            <li key={step} className="rounded-card border border-line bg-white p-6">
              <span className="mono text-primary" aria-hidden>
                0{index + 1}
              </span>
              <p className="mt-3 font-semibold">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="mb-6 text-h3">Courses on this path</h2>
        {path.courses.length > 0 ? (
          <CourseGrid courses={path.courses} />
        ) : (
          <p className="text-muted">
            There are no courses on this path yet.{' '}
            <TextLink to="/courses">See all courses</TextLink>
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
