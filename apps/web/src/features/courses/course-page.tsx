import type { CourseDetail } from '@wta/shared';
import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text, translate } from '../../i18n/index.ts';
import { isNotFound } from '../../lib/api.ts';
import { countOf, formatDuration, formatEnum, formatShortDay } from '../../lib/format.ts';
import { SaveButton } from '../bookmarks/save-button.tsx';
import { EnrollPanel } from './enroll-panel.tsx';
import { useCourse } from './queries.ts';

const t = text.course;
const { units } = text.common;

function Facts({ course }: { course: CourseDetail }) {
  const cohort = course.cohorts[0];
  const facts = [
    cohort
      ? [countOf(cohort.weeks, units.week), t.perWeek(countOf(cohort.weeklyHours, units.hour))]
      : [formatDuration(course.durationMinutes), countOf(course.lessonCount, units.lesson)],
    [formatEnum(course.level), t.formatNote(formatEnum(course.format))],
    cohort
      ? [t.nextCohort, `${formatShortDay(cohort.startsOn)}, ${formatEnum(cohort.language)}`]
      : [t.anyDay, t.anyDayNote],
  ];
  return (
    <ul className="mt-8 grid gap-5 border-t border-line pt-6 sm:grid-cols-3">
      {facts.map(([value, note]) => (
        <li key={value}>
          <span className="block font-semibold">{value}</span>
          <span className="text-sm text-muted">{note}</span>
        </li>
      ))}
    </ul>
  );
}

function Curriculum({ modules }: Pick<CourseDetail, 'modules'>) {
  return (
    <ol className="space-y-3">
      {modules.map((module, index) => (
        <li key={module.id}>
          <details open={index === 0} className="group rounded-card border border-line bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 rounded-card px-5 py-3 [&::-webkit-details-marker]:hidden">
              <h3 className="font-sans text-base font-semibold">
                {t.module} {index + 1}: {module.title}
              </h3>
              <Icon
                name="keyboard_arrow_down"
                className="size-6 text-primary transition-transform group-open:rotate-180"
              />
            </summary>
            <ol className="mx-5 divide-y divide-line border-t border-line pb-2">
              {module.lessons.map((lesson, i) => (
                <li key={lesson.id} className="flex items-center gap-4 py-3 text-sm">
                  <span className="mono text-primary">
                    {index + 1}.{i + 1}
                  </span>
                  <span className="flex-1">
                    {lesson.title}
                    {lesson.isAssignment && <span className="sr-only">, {t.withAssignment}</span>}
                  </span>
                  {lesson.isAssignment && (
                    <Icon name="assignment" className="size-4 text-primary" />
                  )}
                  <span className="shrink-0 text-muted">
                    {formatDuration(lesson.durationMinutes)}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </li>
      ))}
    </ol>
  );
}

function Teacher({ name, headline, bio }: { name: string; headline: string; bio: string }) {
  if (!name) return null;
  return (
    <section
      aria-label={t.teacher}
      className="flex flex-col gap-5 rounded-panel border border-line bg-white p-6 sm:flex-row sm:p-8"
    >
      <Avatar name={name} size="lg" />
      <div className="min-w-0">
        <p className="eyebrow mb-1">{t.teacher}</p>
        <h2 className="text-h4 wrap-anywhere">{name}</h2>
        {headline && <p className="text-sm wrap-anywhere text-muted">{headline}</p>}
        {bio && <p className="mt-4 whitespace-pre-line wrap-anywhere">{bio}</p>}
      </div>
    </section>
  );
}

function CourseView({ course }: { course: CourseDetail }) {
  return (
    <div className="container-page py-10">
      <PageMeta title={course.title} description={course.summary} />
      <p className="mb-8 text-sm">
        <TextLink
          to="/courses"
          className="inline-flex items-center gap-2 font-semibold text-primary"
        >
          <Icon name="arrow_back" className="size-4" />
          {t.back}
        </TextLink>
      </p>
      <div className="grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,689fr)_minmax(0,479fr)]">
        <header>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Badge>{translate(course.careerPath.title)}</Badge>
            {course.isDemo && <Badge tone="dark">{text.common.demo}</Badge>}
            <span className="mono text-muted">
              {countOf(course.modules.length, units.module)} •{' '}
              {countOf(course.lessonCount, units.lesson)}
            </span>
          </p>
          <h1 className="mt-4 text-h1">{course.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{course.summary}</p>
          {course.isDemo && <p className="mt-3 text-sm text-muted">{t.demo}</p>}
          <Facts course={course} />
        </header>

        <aside className="lg:row-span-2">
          <div className="space-y-4">
            <EnrollPanel course={course} />
            <SaveButton kind="courses" id={course.id} />
          </div>
        </aside>

        <div className="space-y-14">
          <section>
            <h2 className="mb-5 text-h3">{t.outcomes}</h2>
            <ul className="space-y-3">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-3">
                  <Icon name="check" className="mt-0.5 size-5 text-primary" />
                  {outcome}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-5 text-h3">{t.about}</h2>
            <Markdown>{course.description}</Markdown>
            <p className="mt-5">
              <TextLink to={`/paths/${course.careerPath.slug}`}>
                {text.result.explore} {translate(course.careerPath.title)}
              </TextLink>
            </p>
          </section>
          <section>
            <h2 className="mb-5 text-h3">{t.curriculum}</h2>
            <Curriculum modules={course.modules} />
          </section>
          <Teacher name={course.teacherName} {...course.teacher} />
        </div>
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
