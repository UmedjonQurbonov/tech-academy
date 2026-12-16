import type { MyJobApplication } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { formatDate } from '../../lib/format.ts';
import { useMyApplications } from './queries.ts';
import { text } from '../../i18n/index.ts';

const t = text.career.mine;

function Application({
  application: { job, message, link, createdAt },
}: {
  application: MyJobApplication;
}) {
  return (
    <li className="rounded-card border border-line bg-white p-6 sm:p-8">
      <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
        {t.sentOn(formatDate(createdAt))}
        {job.isDemo && <Badge>{text.common.demo}</Badge>}
        {!job.isOpen && <Badge>{text.common.closed}</Badge>}
      </p>
      <h2 className="mt-2 text-h4">{job.title}</h2>
      <p>{job.company}</p>
      <p className="mt-4 max-w-3xl whitespace-pre-line wrap-anywhere text-muted">{message}</p>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        <TextLink to={`/career-center/jobs/${job.slug}`}>
          {t.openJob}
          <span className="sr-only">: {job.title}</span>
        </TextLink>
        {link && <ExternalLink href={link}>{t.resume}</ExternalLink>}
      </p>
    </li>
  );
}

export function ApplicationsPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <QueryView query={useMyApplications()} lines={6}>
        {(applications) =>
          applications.length > 0 ? (
            <ul className="space-y-5">
              {applications.map((application) => (
                <Application key={application.job.id} application={application} />
              ))}
            </ul>
          ) : (
            <EmptyState title={t.none}>
              <p>{t.noneBody}</p>
              <ButtonLink to="/career-center">{t.toCenter}</ButtonLink>
            </EmptyState>
          )
        }
      </QueryView>
    </div>
  );
}
