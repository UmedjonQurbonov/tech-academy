import type { CourseCard as Course } from '@wta/shared';
import { Link } from 'react-router';
import { Badge } from '../../components/ui/badge.tsx';
import { formatDuration, formatEnum, plural } from '../../lib/format.ts';
import { CourseCover } from './course-cover.tsx';

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-colors focus-within:border-violet hover:border-violet">
      <CourseCover seed={course.slug} className="aspect-video w-full" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm text-muted">{course.careerPath.title}</p>
        <h3 className="mt-1.5 text-xl font-semibold">
          {/* The link covers the whole card, and screen readers hear only the title. */}
          <Link
            to={`/courses/${course.slug}`}
            className="decoration-rose decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
          >
            {course.title}
          </Link>
        </h3>
        <p className="mt-3 mb-5 text-sm">{course.summary}</p>
        <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4 text-sm text-muted">
          {course.isDemo && <Badge>Demo</Badge>}
          <span>{formatEnum(course.level)}</span>
          <span>{formatDuration(course.durationMinutes)}</span>
          <span>{plural(course.lessonCount, 'lesson')}</span>
        </p>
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
