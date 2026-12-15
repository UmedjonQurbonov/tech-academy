import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ManagedCohort, Paginated, ReceivedCohortApplication } from '@wta/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api, isNotFound } from '../../lib/api.ts';
import { formatDate, formatDay, plural } from '../../lib/format.ts';
import { CohortForm } from './cohort-form.tsx';
import {
  useCreateItem,
  useManagedCourse,
  useManagedItem,
  useManagedItemChange,
} from './queries.ts';
import { StatusBadge } from './status-badge.tsx';

export function NewCohortPage() {
  const { courseId = '' } = useParams();
  const course = useManagedCourse(courseId);
  const create = useCreateItem('cohorts');
  const navigate = useNavigate();
  if (isNotFound(course.error)) return <NotFoundPage />;
  return (
    <div className="max-w-3xl">
      <PageMeta title="New cohort" />
      <p className="mb-4 text-sm">
        <TextLink to={`/admin/courses/${courseId}`}>
          {course.data?.title ?? 'Back to course'}
        </TextLink>
      </p>
      <PageHeader title="New cohort">
        Nobody sees it until you open it for applications on the next page.
      </PageHeader>
      <Card>
        <CohortForm
          submitLabel="Create cohort"
          onSave={(input) => create.mutateAsync({ ...input, courseId })}
          onSaved={({ id }) => void navigate(`/admin/cohorts/${id}`, { replace: true })}
        />
      </Card>
    </div>
  );
}

function StatusActions({ cohort }: { cohort: ManagedCohort }) {
  const change = useManagedItemChange('cohorts', cohort.id);
  const navigate = useNavigate();
  const [action, setAction] = useState<'cancel' | 'delete'>();
  const isOpen = cohort.status === 'OPEN';
  const setStatus = (status: ManagedCohort['status']) =>
    change.mutate(
      { method: 'POST', path: '/status', body: { status } },
      { onSuccess: () => setAction(undefined) },
    );
  const start = (next: typeof action) => {
    change.reset();
    setAction(next);
  };
  const dialog = {
    pending: change.isPending,
    error: change.error,
    onCancel: () => start(undefined),
  };
  const seats = cohort.capacity === null ? '' : ` of ${cohort.capacity}`;

  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={cohort.status} />
        <span className="mr-auto text-sm text-muted">
          {cohort.approvedCount}
          {seats} places given, {cohort.pendingCount} waiting
        </span>
        {isOpen && (
          <ButtonLink to={`/courses/${cohort.course.slug}`} variant="secondary">
            View public page
          </ButtonLink>
        )}
        {cohort.status !== 'CANCELLED' && (
          <>
            {cohort.hasApplications ? (
              <Button variant="secondary" onClick={() => start('cancel')}>
                Cancel cohort
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => start('delete')}>
                Delete
              </Button>
            )}
            <Button
              variant={isOpen ? 'secondary' : 'primary'}
              pending={!action && change.isPending}
              onClick={() => setStatus(isOpen ? 'CLOSED' : 'OPEN')}
            >
              {isOpen ? 'Close applications' : 'Open applications'}
            </Button>
          </>
        )}
      </div>
      {!action && change.error && <Alert tone="error">{change.error.message}</Alert>}
      {action === 'cancel' && (
        <ConfirmDialog
          {...dialog}
          title="Cancel this cohort?"
          confirmLabel="Cancel cohort"
          cancelLabel="Keep it"
          onConfirm={() => setStatus('CANCELLED')}
        >
          <p>
            Everyone with a place or a waiting application gets an email. Their lessons stay open.
            This cannot be undone.
          </p>
        </ConfirmDialog>
      )}
      {action === 'delete' && (
        <ConfirmDialog
          {...dialog}
          title="Delete this cohort?"
          confirmLabel="Delete"
          onConfirm={() =>
            change.mutate(
              { method: 'DELETE' },
              {
                onSuccess: () =>
                  void navigate(`/admin/courses/${cohort.course.id}`, { replace: true }),
              },
            )
          }
        >
          <p>This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

interface ApplicationProps {
  application: ReceivedCohortApplication;
  cohort: ManagedCohort;
}

function Application({ application, cohort }: ApplicationProps) {
  const { id, name, email, message, status, createdAt } = application;
  const change = useManagedItemChange('cohorts', cohort.id);
  const [declining, setDeclining] = useState(false);
  const decide = (decision: 'APPROVED' | 'DECLINED') =>
    change.mutate(
      { method: 'POST', path: `/applications/${id}/decision`, body: { status: decision } },
      { onSuccess: () => setDeclining(false) },
    );
  return (
    <li className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-h5 wrap-anywhere">{name}</h3>
        <StatusBadge status={status} />
      </div>
      <p className="mt-1 text-sm wrap-anywhere text-muted">
        <a href={`mailto:${email}`} className="underline underline-offset-4">
          {email}
        </a>
        , {formatDate(createdAt)}
      </p>
      <p className="mt-4 whitespace-pre-line wrap-anywhere">{message}</p>
      {cohort.status !== 'CANCELLED' && (
        <div className="mt-5 flex flex-wrap gap-3">
          {status !== 'APPROVED' && (
            <Button
              size="small"
              aria-label={`Approve ${name}`}
              pending={!declining && change.isPending}
              onClick={() => decide('APPROVED')}
            >
              Approve
            </Button>
          )}
          {status !== 'DECLINED' && (
            <Button
              size="small"
              variant="secondary"
              aria-label={`Decline ${name}`}
              onClick={() => {
                change.reset();
                setDeclining(true);
              }}
            >
              Decline
            </Button>
          )}
        </div>
      )}
      {!declining && change.isError && (
        <div className="mt-4">
          <Alert tone="error">{change.error.message}</Alert>
        </div>
      )}
      {declining && (
        <ConfirmDialog
          title={`Decline ${name}?`}
          confirmLabel="Decline"
          pending={change.isPending}
          error={change.error}
          onCancel={() => setDeclining(false)}
          onConfirm={() => decide('DECLINED')}
        >
          <p>
            {status === 'APPROVED' &&
              'This person loses the place in the cohort but keeps the lessons. '}
            An email will tell them. You can still approve them later.
          </p>
        </ConfirmDialog>
      )}
    </li>
  );
}

function Applications({ cohort }: { cohort: ManagedCohort }) {
  const [page, setPage] = useState(1);
  const applications = useQuery({
    queryKey: ['manage', 'cohorts', 'applications', cohort.id, page],
    queryFn: () =>
      api<Paginated<ReceivedCohortApplication>>(
        `/admin/cohorts/${cohort.id}/applications?page=${page}`,
      ),
    placeholderData: keepPreviousData,
  });
  return (
    <section aria-labelledby="applications-heading">
      <h2 id="applications-heading" className="mb-6 text-h3">
        Applications
      </h2>
      <QueryView query={applications} lines={5}>
        {(data) =>
          data.total > 0 ? (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {data.items.map((item) => (
                  <Application key={item.id} application={item} cohort={cohort} />
                ))}
              </ul>
              <Pagination data={data} noun="application" onPage={setPage} />
            </>
          ) : (
            <p className="text-muted">Nobody has applied yet.</p>
          )
        }
      </QueryView>
    </section>
  );
}

function CohortEditor({ cohort }: { cohort: ManagedCohort }) {
  const update = useManagedItemChange('cohorts', cohort.id);
  return (
    <>
      <PageMeta title={`Cohort: ${cohort.course.title}`} />
      <h1 className="text-h1">{cohort.course.title}</h1>
      <p className="mt-3 mb-5 text-lg text-muted">
        Cohort from {formatDay(cohort.startsOn)} to {formatDay(cohort.endsOn)},{' '}
        {plural(cohort.weeks, 'week')}
      </p>
      <StatusActions cohort={cohort} />
      <div className="grid items-start gap-12 xl:grid-cols-2">
        <Applications cohort={cohort} />
        {cohort.status !== 'CANCELLED' && (
          <Card aria-labelledby="details-heading">
            <h2 id="details-heading" className="text-h3">
              Plan
            </h2>
            <p className="mt-2 mb-6 text-sm text-muted">
              If the dates, the schedule or the link change, the students get an email.
            </p>
            <CohortForm
              cohort={cohort}
              submitLabel="Save plan"
              onSave={(body) => update.mutateAsync({ method: 'PATCH', body })}
            />
          </Card>
        )}
      </div>
    </>
  );
}

export function CohortPage() {
  const { cohortId = '' } = useParams();
  const cohort = useManagedItem('cohorts', cohortId);
  if (isNotFound(cohort.error)) return <NotFoundPage />;
  return (
    <>
      <p className="mb-4 text-sm">
        <TextLink to="/admin/cohorts">All cohorts</TextLink>
      </p>
      <QueryView query={cohort} lines={10}>
        {(data) => <CohortEditor key={data.id} cohort={data} />}
      </QueryView>
    </>
  );
}
