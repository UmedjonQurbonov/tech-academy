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
import { text, translate } from '../../i18n/index.ts';

const t = text.career.job;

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
      <p className="text-sm text-muted">{t.seenBy(email)}</p>
      <TextAreaField
        label={t.message}
        hint={t.messageHint}
        rows={6}
        error={errors.message?.message}
        {...form.register('message')}
      />
      <TextField
        label={t.link}
        hint={text.common.optional}
        type="url"
        placeholder="https://"
        error={errors.link?.message}
        {...form.register('link')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {t.send}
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
      <Alert tone="success">{t.appliedOn(formatDate(appliedAt))}</Alert>
      <div className="flex flex-wrap items-center gap-5">
        <Button variant="secondary" onClick={() => setConfirming(true)}>
          {t.withdraw}
        </Button>
        <TextLink to="/dashboard/career">{t.seeMine}</TextLink>
      </div>
      {confirming && (
        <ConfirmDialog
          title={t.withdrawTitle}
          confirmLabel={t.withdrawConfirm}
          pending={application.isPending}
          error={application.error}
          onCancel={() => setConfirming(false)}
          onConfirm={() => application.mutate(undefined, { onSuccess: () => setConfirming(false) })}
        >
          <p>{t.withdrawBody}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function Apply({ job }: { job: JobDetail }) {
  const user = useSession().data?.user;
  const from = { from: `/career-center/jobs/${job.slug}` };
  if (job.appliedAt) return <Applied job={job} appliedAt={job.appliedAt} />;
  if (!job.isOpen) return <p>{t.isClosed}</p>;
  if (job.applyUrl) {
    return (
      <p>
        {t.elsewhere}{' '}
        <ExternalLink href={job.applyUrl}>
          {t.applyOn(new URL(job.applyUrl).hostname.replace(/^www\./, ''))}
        </ExternalLink>
      </p>
    );
  }
  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ButtonLink to="/register" state={from}>
          {t.createAccount}
        </ButtonLink>
        <span>
          {text.common.haveAccount}{' '}
          <TextLink to="/login" state={from}>
            {text.common.signIn}
          </TextLink>
        </span>
      </div>
    );
  }
  return <ApplicationForm job={job} email={user.email} />;
}

function JobView({ job }: { job: JobDetail }) {
  const facts = [
    [text.common.type, formatEnum(job.type)],
    [text.common.level, formatEnum(job.level)],
    [text.career.workplace, formatEnum(job.workplace)],
    [t.location, job.location],
    [text.career.applyBy, job.closesOn && formatDay(job.closesOn)],
  ];
  return (
    <div className="container-page grid grid-cols-1 items-start gap-x-16 gap-y-10 py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <PageMeta title={`${job.title}, ${job.company}`} description={job.summary} />
      <header>
        <p className="text-sm">
          <TextLink to="/career-center">{t.all}</TextLink>
        </p>
        <h1 className="mt-3 text-h1">{job.title}</h1>
        <p className="mt-3 text-h5">{job.company}</p>
        <p className="mt-4 max-w-2xl text-lg text-muted">{job.summary}</p>
        {job.isDemo && (
          <p className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <Badge>{text.common.demo}</Badge> {t.demo}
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
            <dt className="text-muted">{text.common.careerPath}</dt>
            <dd className="text-right">
              <TextLink to={`/paths/${job.careerPath.slug}`}>
                {translate(job.careerPath.title)}
              </TextLink>
            </dd>
          </div>
        </dl>
        <SaveButton kind="jobs" id={job.id} />
      </aside>
      <div className="space-y-12">
        <section>
          <h2 className="mb-5 text-h3">{t.about}</h2>
          <Markdown>{job.description}</Markdown>
        </section>
        <Card aria-labelledby="apply-heading">
          <h2 id="apply-heading" className="mb-5 text-h3">
            {job.appliedAt ? t.yours : t.apply}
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
