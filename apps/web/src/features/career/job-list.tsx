import type { JobCard } from '@wta/shared';
import { Link } from 'react-router';
import { Badge } from '../../components/ui/badge.tsx';
import { formatDay, formatEnum } from '../../lib/format.ts';
import { text, translate } from '../../i18n/index.ts';

export function JobList({ jobs }: { jobs: JobCard[] }) {
  return (
    <ul className="space-y-4">
      {jobs.map((job) => (
        <li
          key={job.id}
          className="group relative rounded-card border border-line bg-white p-6 transition-colors focus-within:border-primary hover:border-primary"
        >
          <p className="text-sm text-muted">{job.company}</p>
          <h3 className="mt-1 text-h4">
            <Link
              to={`/career-center/jobs/${job.slug}`}
              className="decoration-pink decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
            >
              {job.title}
            </Link>
          </h3>
          <p className="mt-2 max-w-3xl">{job.summary}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            {job.isDemo && <Badge>{text.common.demo}</Badge>}
            {!job.isOpen && <Badge>{text.common.closed}</Badge>}
            <span>{translate(job.careerPath.title)}</span>
            <span>{formatEnum(job.type)}</span>
            <span>{formatEnum(job.level)}</span>
            <span>
              {job.location}, {formatEnum(job.workplace).toLowerCase()}
            </span>
            {job.isOpen && job.closesOn && (
              <span>
                {text.career.applyBy} {formatDay(job.closesOn)}
              </span>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
