import type { CourseCard as Course } from '@wta/shared';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { text, translate } from '../../i18n/index.ts';
import { countOf, formatDuration, formatEnum, formatShortDay } from '../../lib/format.ts';

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="relative flex h-full flex-col rounded-card border border-line bg-white p-6 transition-colors focus-within:border-primary hover:border-primary">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="flex flex-wrap gap-2">
          <Badge>{translate(course.careerPath.title)}</Badge>
          {course.isDemo && <Badge tone="dark">{text.common.demo}</Badge>}
        </span>
        <span className="mono text-muted">
          {course.nextCohort
            ? countOf(course.nextCohort.weeks, text.common.units.week)
            : formatDuration(course.durationMinutes)}
        </span>
      </div>
      {course.nextCohort && (
        <p className="mono mt-3 text-primary">
          {text.programs.nextCohort} • {formatShortDay(course.nextCohort.startsOn)}
        </p>
      )}
      <h3 className="mt-5 text-h4">{course.title}</h3>
      <p className="mt-2 mb-6 text-sm text-muted">{course.summary}</p>
      <div className="mt-auto">
        {course.teacherName && (
          <p className="mb-5 flex items-center gap-3 text-sm text-muted">
            <Avatar name={course.teacherName} size="sm" />
            <span className="min-w-0 wrap-anywhere">
              {text.programs.teacher}: {course.teacherName}
            </span>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-xs text-muted">
            {formatEnum(course.level)} • {countOf(course.lessonCount, text.common.units.lesson)}
          </span>
          <ActionLink
            to={`/courses/${course.slug}`}
            aria-label={`${text.programs.learnMore}: ${course.title}`}
            className="text-primary after:absolute after:inset-0"
          >
            {text.programs.learnMore}
          </ActionLink>
        </div>
      </div>
    </article>
  );
}

export function CourseGrid({ courses }: { courses: Course[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <li key={course.id}>
          <CourseCard course={course} />
        </li>
      ))}
    </ul>
  );
}
