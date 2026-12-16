import type { CourseProgress } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { text, translate } from '../../i18n/index.ts';

const t = text.myCourses;

function MyCourse({ item }: { item: CourseProgress }) {
  const { course, completedLessons, resumeLessonId } = item;
  const action = resumeLessonId === null ? t.review : completedLessons === 0 ? t.start : t.resume;
  const percent = course.lessonCount
    ? Math.round((completedLessons / course.lessonCount) * 100)
    : 0;
  return (
    <li className="flex flex-col rounded-card border border-line bg-white p-6">
      <p className="flex flex-wrap items-center justify-between gap-2">
        <Badge>{translate(course.careerPath.title)}</Badge>
        <span className="mono text-primary">{percent}%</span>
      </p>
      <h3 className="mt-4 mb-5 text-h5">{course.title}</h3>
      <div className="mt-auto space-y-5">
        <ProgressBar done={completedLessons} total={course.lessonCount} />
        <ButtonLink
          to={`/dashboard/courses/${course.id}`}
          variant={resumeLessonId === null ? 'secondary' : 'primary'}
          size="small"
          aria-label={`${action}: ${course.title}`}
        >
          {action}
          <Icon name="arrow_forward" className="size-4" />
        </ButtonLink>
      </div>
    </li>
  );
}

export function MyCourses({ items }: { items: CourseProgress[] }) {
  if (items.length === 0) {
    return (
      <EmptyState title={t.none}>
        <p>{t.noneBody}</p>
        <ButtonLink to="/courses">{text.common.browseCourses}</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {items.map((item) => (
        <MyCourse key={item.course.id} item={item} />
      ))}
    </ul>
  );
}
