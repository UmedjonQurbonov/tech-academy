import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ManagedJob, Paginated, ReceivedJobApplication } from '@wta/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Card } from '../../components/ui/card.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { api, isNotFound } from '../../lib/api.ts';
import { formatDate, plural } from '../../lib/format.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { JobForm } from './job-form.tsx';
import { useCreateItem, useManagedItem, useManagedItemChange } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';
import { StatusPanel } from './status-panel.tsx';

const BackLink = () => (
  <p className="mb-4 text-sm">
    <TextLink to="/admin/jobs">All jobs</TextLink>
  </p>
);

export function NewJobPage() {
  const navigate = useNavigate();
  const paths = useCareerPaths();
  const create = useCreateItem('jobs');
  return (
    <div className="max-w-3xl">
      <PageMeta title="New job" />
      <BackLink />
      <PageHeader title="New job">
        It starts as a draft that only administrators can see.
      </PageHeader>
      <Card>
        <QueryView query={paths} lines={8}>
          {(items) => (
            <JobForm
              paths={items}
              submitLabel="Create draft"
              onSave={(input) => create.mutateAsync(input)}
              onSaved={({ id }) => void navigate(`/admin/jobs/${id}`, { replace: true })}
            />
          )}
        </QueryView>
      </Card>
    </div>
  );
}

function Applications({ job }: { job: ManagedJob }) {
  const [page, setPage] = useState(1);
  const applications = useQuery({
    queryKey: ['manage', 'jobs', 'applications', job.id, page],
    queryFn: () =>
      api<Paginated<ReceivedJobApplication>>(`/admin/jobs/${job.id}/applications?page=${page}`),
    placeholderData: keepPreviousData,
  });
  return (
    <section aria-labelledby="applications-heading">
      <h2 id="applications-heading" className="mb-6 text-2xl font-medium">
        Applications
      </h2>
      <QueryView query={applications} lines={5}>
        {(data) =>
          data.total > 0 ? (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {data.items.map((item) => (
                  <li key={item.id} className="py-6">
                    <h3 className="text-lg font-semibold wrap-anywhere">{item.name}</h3>
                    <p className="mt-1 text-sm wrap-anywhere text-muted">
                      <a href={`mailto:${item.email}`} className="underline underline-offset-4">
                        {item.email}
                      </a>
                      , {formatDate(item.createdAt)}
                    </p>
                    <p className="mt-4 whitespace-pre-line wrap-anywhere">{item.message}</p>
                    {item.link && (
                      <p className="mt-4">
                        <ExternalLink href={item.link}>Resume or portfolio</ExternalLink>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              <Pagination data={data} noun="application" onPage={setPage} />
            </>
          ) : (
            <p className="text-muted">
              {job.applyUrl
                ? 'People apply on the employer’s page, so nothing arrives here.'
                : 'Nobody has applied yet.'}
            </p>
          )
        }
      </QueryView>
    </section>
  );
}

function JobEditor({ job }: { job: ManagedJob }) {
  const paths = useCareerPaths();
  const update = useManagedItemChange('jobs', job.id);
  const status = useManagedItemChange('jobs', job.id);
  const isDraft = job.status === 'DRAFT';
  const isPublished = job.status === 'PUBLISHED';
  return (
    <>
      <PageMeta title={`Edit: ${job.title}`} />
      <h1 className="mb-4 text-3xl font-medium sm:text-4xl">{job.title}</h1>
      <StatusPanel
        badge={<StatusBadge status={job.status} />}
        info={`${job.company}, ${plural(job.applicationCount, 'application')}`}
        title={job.title}
        isDraft={isDraft}
        change={status}
        viewUrl={isDraft ? undefined : `/career-center/jobs/${job.slug}`}
        publishLabel={isPublished ? undefined : isDraft ? 'Publish' : 'Publish again'}
        stop={
          isPublished
            ? {
                status: 'CLOSED',
                label: 'Close job',
                title: 'Close this job?',
                text: 'It will leave the list and accept no new applications. You keep the ones you have, and you can publish it again.',
              }
            : undefined
        }
        listUrl="/admin/jobs"
      />
      <div className="grid items-start gap-12 xl:grid-cols-2">
        <Card aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-6 text-2xl font-medium">
            Job details
          </h2>
          <QueryView query={paths} lines={8}>
            {(items) => (
              <JobForm
                paths={items}
                job={job}
                submitLabel="Save details"
                onSave={(body) => update.mutateAsync({ method: 'PATCH', body })}
              />
            )}
          </QueryView>
        </Card>
        {!isDraft && <Applications job={job} />}
      </div>
    </>
  );
}

export function JobPage() {
  const { jobId = '' } = useParams();
  const job = useManagedItem('jobs', jobId);
  if (isNotFound(job.error)) return <NotFoundPage />;
  return (
    <>
      <BackLink />
      <QueryView query={job} lines={10}>
        {(data) => <JobEditor key={data.id} job={data} />}
      </QueryView>
    </>
  );
}
