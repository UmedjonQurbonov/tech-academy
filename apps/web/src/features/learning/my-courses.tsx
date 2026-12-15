import type { CourseProgress } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { CourseCover } from '../courses/course-cover.tsx';

function MyCourse({ item }: { item: CourseProgress }) {
  const { course, completedLessons, resumeLessonId } = item;
  const action = resumeLessonId === null ? 'Review' : completedLessons === 0 ? 'Start' : 'Continue';
  return (
    <li className="flex flex-col gap-6 overflow-hidden rounded-card border border-line bg-white p-5 sm:flex-row sm:items-center">
      <CourseCover seed={course.slug} className="aspect-video w-full rounded-control sm:w-44" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{course.careerPath.title}</p>
        <h3 className="mt-1 mb-4 text-xl font-semibold">{course.title}</h3>
        <ProgressBar done={completedLessons} total={course.lessonCount} />
      </div>
      <ButtonLink
        to={`/dashboard/courses/${course.id}`}
        variant={resumeLessonId === null ? 'secondary' : 'primary'}
        aria-label={`${action} ${course.title}`}
      >
        {action}
      </ButtonLink>
    </li>
  );
}

export function MyCourses({ items }: { items: CourseProgress[] }) {
  if (items.length === 0) {
    return (
      <EmptyState title="Your first course is waiting">
        <p>Choose something that makes you curious. You can always change direction later.</p>
        <ButtonLink to="/courses">Browse courses</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <MyCourse key={item.course.id} item={item} />
      ))}
    </ul>
  );
}
