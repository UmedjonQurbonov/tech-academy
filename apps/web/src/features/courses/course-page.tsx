import type { CourseDetail } from '@wta/shared';
import { Check } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { formatDuration, formatEnum, plural } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { SaveButton } from '../bookmarks/save-button.tsx';
import { CourseCover } from './course-cover.tsx';
import { useCourse, useEnroll } from './queries.ts';

function EnrollAction({ course }: { course: CourseDetail }) {
  const user = useSession().data?.user;
  const enroll = useEnroll(course.id);
  const navigate = useNavigate();
  const learnUrl = `/dashboard/courses/${course.id}`;

  if (course.enrolled) {
    return (
      <ButtonLink to={learnUrl} className="w-full">
        Continue learning
      </ButtonLink>
    );
  }
  if (!user) {
    return (
      <>
        <ButtonLink to="/register" state={{ from: `/courses/${course.slug}` }} className="w-full">
          Create an account to start
        </ButtonLink>
        <p className="mt-4 text-center text-sm text-muted">
          Already with us?{' '}
          <TextLink to="/login" state={{ from: `/courses/${course.slug}` }}>
            Log in
          </TextLink>
        </p>
      </>
    );
  }
  return (
    <div className="space-y-4">
      <Button
        className="w-full"
        pending={enroll.isPending}
        onClick={() => enroll.mutate(undefined, { onSuccess: () => void navigate(learnUrl) })}
      >
        Enroll in this course
      </Button>
      {enroll.isError && <Alert tone="error">{enroll.error.message}</Alert>}
    </div>
  );
}

function CourseView({ course }: { course: CourseDetail }) {
  const facts = [
    ['Level', formatEnum(course.level)],
    ['Format', formatEnum(course.format)],
    [
      'Length',
      `${formatDuration(course.durationMinutes)}, ${plural(course.lessonCount, 'lesson')}`,
    ],
    ['Teacher', course.teacherName],
  ];
  return (
    <div className="container-page grid grid-cols-1 gap-x-16 gap-y-10 py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <PageMeta title={course.title} description={course.summary} />
      <header>
        <p className="text-sm">
          <TextLink to={`/paths/${course.careerPath.slug}`}>{course.careerPath.title}</TextLink>
        </p>
        <h1 className="mt-3 text-4xl font-medium sm:text-5xl">{course.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{course.summary}</p>
        {course.isDemo && (
          <p className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <Badge>Demo</Badge> A sample course that shows how learning here works.
          </p>
        )}
      </header>

      <aside className="lg:row-span-2">
        <div className="overflow-hidden rounded-card border border-line bg-white lg:sticky lg:top-6">
          <CourseCover seed={course.slug} className="aspect-video w-full" />
          <div className="p-6">
            <dl className="mb-6 space-y-3 text-sm">
              {facts.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-4">
                  <dt className="text-muted">{name}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <EnrollAction course={course} />
            <div className="mt-4 space-y-4">
              <SaveButton kind="courses" id={course.id} />
            </div>
          </div>
        </div>
      </aside>

      <div className="space-y-12">
        <section>
          <h2 className="mb-5 text-2xl font-medium">What you will be able to do</h2>
          <ul className="space-y-3">
            {course.outcomes.map((outcome) => (
              <li key={outcome} className="flex gap-3">
                <Check className="mt-1 size-5 shrink-0 text-violet" aria-hidden />
                {outcome}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-5 text-2xl font-medium">About the course</h2>
          <Markdown>{course.description}</Markdown>
        </section>
        <section>
          <h2 className="mb-5 text-2xl font-medium">Programme</h2>
          <ol className="space-y-8">
            {course.modules.map((module) => (
              <li key={module.id}>
                <h3 className="font-sans text-base font-semibold">{module.title}</h3>
                <ol className="mt-3 divide-y divide-line border-y border-line">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex justify-between gap-6 py-3 text-sm">
                      <span>{lesson.title}</span>
                      <span className="shrink-0 text-muted">
                        {formatDuration(lesson.durationMinutes)}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export function CoursePage() {
  const { slug = '' } = useParams();
  const course = useCourse(slug);
  if (isNotFound(course.error)) return <NotFoundPage />;
  return course.data ? (
    <CourseView course={course.data} />
  ) : (
    <div className="container-page py-12">
      <QueryView query={course} lines={8}>
        {() => null}
      </QueryView>
    </div>
  );
}
