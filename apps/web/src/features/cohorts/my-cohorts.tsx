import type { MyCohort } from '@wta/shared';
import { Badge } from '../../components/ui/badge.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { formatDate } from '../../lib/format.ts';
import { CohortFacts } from './cohort-facts.tsx';
import { useMyCohorts } from './queries.ts';
import { WithdrawButton } from './withdraw-button.tsx';

const t = text.cohorts;
const tones = { PENDING: 'neutral', APPROVED: 'success', DECLINED: 'muted' } as const;

function Cohort({ cohort }: { cohort: MyCohort }) {
  const { course, status, cancelled, meetingUrl } = cohort;
  const approved = status === 'APPROVED' && !cancelled;
  return (
    <li className="flex flex-col rounded-card border border-line bg-white p-6">
      <p className="flex flex-wrap gap-2">
        {cancelled ? (
          <Badge tone="danger">{t.cancelled}</Badge>
        ) : (
          <Badge tone={tones[status]}>{t.status[status]}</Badge>
        )}
        {course.isDemo && <Badge tone="dark">{text.common.demo}</Badge>}
      </p>
      <h3 className="mt-4 text-h5">{course.title}</h3>
      <p className="mt-1 mb-5 text-sm text-muted">
        {t.applied} {formatDate(cohort.appliedAt)}
      </p>
      <CohortFacts cohort={cohort} />
      <div className="mt-auto space-y-4 pt-5 text-sm">
        {approved && (
          <p>
            {meetingUrl ? (
              <ExternalLink href={meetingUrl}>{t.meeting}</ExternalLink>
            ) : (
              <span className="text-muted">{t.noMeeting}</span>
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {approved && (
            <TextLink to={`/dashboard/courses/${course.id}`}>
              {t.openCourse}
              <span className="sr-only"> {course.title}</span>
            </TextLink>
          )}
          {!cancelled && status !== 'DECLINED' && <WithdrawButton cohort={cohort} />}
        </div>
      </div>
    </li>
  );
}

/** Takes space only when the student has applied to a cohort. */
export function MyCohorts() {
  const cohorts = useMyCohorts().data ?? [];
  if (cohorts.length === 0) return null;
  return (
    <section>
      <h2 className="mb-5 text-h4">{t.title}</h2>
      <ul className="grid gap-6 sm:grid-cols-2">
        {cohorts.map((cohort) => (
          <Cohort key={cohort.id} cohort={cohort} />
        ))}
      </ul>
    </section>
  );
}
