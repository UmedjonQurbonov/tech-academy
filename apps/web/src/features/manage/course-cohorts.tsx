import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDay, formatEnum, plural } from '../../lib/format.ts';
import { useManagedItems } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';

/** The cohorts of one course, next to its programme. */
export function CourseCohorts({ courseId }: { courseId: string }) {
  const cohorts = useManagedItems('cohorts', `course=${courseId}&pageSize=100`);
  return (
    <section aria-labelledby="cohorts-heading">
      <h2 id="cohorts-heading" className="text-h3">
        Cohorts
      </h2>
      <p className="mt-2 mb-6 text-sm text-muted">
        Groups that take this course together from a set day. The course stays open at any pace.
      </p>
      <QueryView query={cohorts} lines={2}>
        {({ items }) =>
          items.length > 0 && (
            <ul className="mb-6 divide-y divide-line rounded-card border border-line bg-white px-5">
              {items.map((cohort) => (
                <li
                  key={cohort.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm"
                >
                  <TextLink to={`/admin/cohorts/${cohort.id}`}>
                    {formatDay(cohort.startsOn)}
                  </TextLink>
                  <span className="mr-auto text-muted">
                    {formatEnum(cohort.language)}, {plural(cohort.weeks, 'week')}
                  </span>
                  <StatusBadge status={cohort.status} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryView>
      <ButtonLink to={`/admin/courses/${courseId}/cohorts/new`} variant="secondary">
        Plan a cohort
      </ButtonLink>
    </section>
  );
}
