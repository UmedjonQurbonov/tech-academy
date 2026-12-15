import { zodResolver } from '@hookform/resolvers/zod';
import type { JobApplicationInput, JobDetail } from '@wta/shared';
import { jobApplicationSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDate, formatDay, formatEnum } from '../../lib/format.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';
import { useSession } from '../auth/session.ts';
import { SaveButton } from '../bookmarks/save-button.tsx';
import { useApplication, useJob } from './queries.ts';

function ApplicationForm({ job, email }: { job: JobDetail; email: string }) {
  const application = useApplication(job.id);
  const form = useForm<JobApplicationInput>({
    resolver: zodResolver(jobApplicationSchema),
    defaultValues: { message: '', link: '' },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const { warning } = useUnsavedWarning(isDirty);
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit((values) =>
        application.mutateAsync(values).catch((error: unknown) => showServerErrors(form, error)),
      )}
    >
      <p className="text-sm text-muted">
        Administrators of the academy will see your name, {email}, and what you write here.
      </p>
      <TextAreaField
        label="About you"
        hint="Why this job, and what have you already tried or learned?"
        rows={6}
        error={errors.message?.message}
        {...form.register('message')}
      />
      <TextField
        label="Link to your resume or portfolio"
        hint="Optional."
        type="url"
        placeholder="https://"
        error={errors.link?.message}
        {...form.register('link')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        Send application
      </Button>
      {warning}
    </form>
  );
}

function Applied({ job, appliedAt }: { job: JobDetail; appliedAt: string }) {
  const application = useApplication(job.id);
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="space-y-5">
      <Alert tone="success">You applied on {formatDate(appliedAt)}.</Alert>
      <div className="flex flex-wrap items-center gap-5">
        <Button variant="secondary" onClick={() => setConfirming(true)}>
          Withdraw application
        </Button>
        <TextLink to="/dashboard/career">See my applications</TextLink>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Withdraw your application?"
          confirmLabel="Withdraw"
          pending={application.isPending}
          error={application.error}
          onCancel={() => setConfirming(false)}
          onConfirm={() => application.mutate(undefined, { onSuccess: () => setConfirming(false) })}
        >
          <p>Your text will be deleted. You can apply again while the job is open.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function Apply({ job }: { job: JobDetail }) {
  const user = useSession().data?.user;
  const from = { from: `/career-center/jobs/${job.slug}` };
  if (job.appliedAt) return <Applied job={job} appliedAt={job.appliedAt} />;
  if (!job.isOpen) return <p>This job no longer accepts applications.</p>;
  if (job.applyUrl) {
    return (
      <p>
        The employer accepts applications on another website:{' '}
        <ExternalLink href={job.applyUrl}>
          Apply on {new URL(job.applyUrl).hostname.replace(/^www\./, '')}
        </ExternalLink>
      </p>
    );
  }
  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ButtonLink to="/register" state={from}>
          Create an account to apply
        </ButtonLink>
        <span>
          Already with us?{' '}
          <TextLink to="/login" state={from}>
            Log in
          </TextLink>
        </span>
      </div>
    );
  }
  return <ApplicationForm job={job} email={user.email} />;
}

function JobView({ job }: { job: JobDetail }) {
  const facts = [
    ['Type', formatEnum(job.type)],
    ['Level', formatEnum(job.level)],
    ['Workplace', formatEnum(job.workplace)],
    ['Location', job.location],
    ['Apply by', job.closesOn && formatDay(job.closesOn)],
  ];
  return (
    <div className="container-page grid grid-cols-1 items-start gap-x-16 gap-y-10 py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <PageMeta title={`${job.title}, ${job.company}`} description={job.summary} />
      <header>
        <p className="text-sm">
          <TextLink to="/career-center">All positions</TextLink>
        </p>
        <h1 className="mt-3 text-4xl font-medium sm:text-5xl">{job.title}</h1>
        <p className="mt-3 text-lg font-semibold">{job.company}</p>
        <p className="mt-4 max-w-2xl text-lg text-muted">{job.summary}</p>
        {job.isDemo && (
          <p className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <Badge>Demo</Badge> A sample, not a real job. The employer does not exist.
          </p>
        )}
      </header>
      <aside className="rounded-card border border-line bg-white p-6 lg:row-span-2">
        <dl className="mb-6 space-y-3 text-sm">
          {facts.map(
            ([name, value]) =>
              value && (
                <div key={name} className="flex justify-between gap-4">
                  <dt className="text-muted">{name}</dt>
                  <dd className="text-right font-semibold wrap-anywhere">{value}</dd>
                </div>
              ),
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Career path</dt>
            <dd className="text-right">
              <TextLink to={`/paths/${job.careerPath.slug}`}>{job.careerPath.title}</TextLink>
            </dd>
          </div>
        </dl>
        <SaveButton kind="jobs" id={job.id} />
      </aside>
      <div className="space-y-12">
        <section>
          <h2 className="mb-5 text-2xl font-medium">About the job</h2>
          <Markdown>{job.description}</Markdown>
        </section>
        <Card aria-labelledby="apply-heading">
          <h2 id="apply-heading" className="mb-5 text-2xl font-medium">
            {job.appliedAt ? 'Your application' : 'Apply'}
          </h2>
          <Apply job={job} />
        </Card>
      </div>
    </div>
  );
}

export function JobPage() {
  const { slug = '' } = useParams();
  const job = useJob(slug);
  if (isNotFound(job.error)) return <NotFoundPage />;
  return job.data ? (
    <JobView job={job.data} />
  ) : (
    <div className="container-page py-12">
      <QueryView query={job} lines={8}>
        {() => null}
      </QueryView>
    </div>
  );
}
