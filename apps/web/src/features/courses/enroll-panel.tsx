import { zodResolver } from '@hookform/resolvers/zod';
import type { CohortCard, CourseDetail, MyCohort } from '@wta/shared';
import { cohortApplicationSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDay, formatEnum, formatShortDay } from '../../lib/format.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';
import { useSession } from '../auth/session.ts';
import { CohortFacts } from '../cohorts/cohort-facts.tsx';
import { useCohortApplication } from '../cohorts/queries.ts';
import { WithdrawButton } from '../cohorts/withdraw-button.tsx';
import { useEnroll } from './queries.ts';

const t = text.course;

function ApplicationForm({ cohort }: { cohort: CohortCard }) {
  const application = useCohortApplication();
  const form = useForm({
    resolver: zodResolver(cohortApplicationSchema),
    defaultValues: { message: '' },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const { warning } = useUnsavedWarning(isDirty);
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={form.handleSubmit((body) =>
        application
          .mutateAsync({ cohortId: cohort.id, body })
          .catch((error: unknown) => showServerErrors(form, error)),
      )}
    >
      <TextAreaField
        label={t.cohort.question}
        hint={t.cohort.hint}
        error={errors.message?.message}
        {...form.register('message')}
      />
      <p className="text-sm text-muted">{t.cohort.seenBy}</p>
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" className="w-full" pending={isSubmitting}>
        {t.cohort.apply}
      </Button>
      {warning}
    </form>
  );
}

interface AccountLinksProps {
  slug: string;
  label: string;
}

function AccountLinks({ slug, label }: AccountLinksProps) {
  const state = { from: `/courses/${slug}` };
  return (
    <>
      <ButtonLink to="/register" state={state} className="w-full">
        {label}
      </ButtonLink>
      <p className="text-center text-sm text-muted">
        {t.haveAccount}{' '}
        <TextLink to="/login" state={state}>
          {text.nav.signIn}
        </TextLink>
      </p>
    </>
  );
}

function CohortChoice({ course, cohorts }: { course: CourseDetail; cohorts: CohortCard[] }) {
  const user = useSession().data?.user;
  const [chosenId, setChosenId] = useState<string>();
  const cohort = cohorts.find(({ id }) => id === chosenId) ?? cohorts[0];
  if (!cohort) return null;
  return (
    <>
      {cohorts.length > 1 && (
        <SelectField
          label={t.cohort.choose}
          value={cohort.id}
          onChange={(event) => setChosenId(event.target.value)}
          options={cohorts.map(({ id, startsOn, language }) => ({
            value: id,
            label: `${formatShortDay(startsOn)}, ${formatEnum(language)}`,
          }))}
        />
      )}
      <div className="rounded-card bg-cream p-4">
        <CohortFacts cohort={cohort} />
      </div>
      {cohort.seatsLeft === 0 ? (
        <p className="text-sm font-semibold">{t.cohort.full}</p>
      ) : user ? (
        <ApplicationForm key={cohort.id} cohort={cohort} />
      ) : (
        <AccountLinks slug={course.slug} label={t.cohort.register} />
      )}
    </>
  );
}

function Applied({ application }: { application: MyCohort }) {
  const approved = application.status === 'APPROVED';
  return (
    <>
      <p className="text-sm text-muted">{approved ? t.cohort.approved : t.cohort.pending}</p>
      <div className="rounded-card bg-cream p-4">
        <CohortFacts cohort={application} />
      </div>
      <p className="text-sm">
        <TextLink to="/dashboard/courses">{t.cohort.myCohorts}</TextLink>
      </p>
      <WithdrawButton cohort={application} />
    </>
  );
}

/** Learning without a group: one button, whatever the cohorts are doing. */
function OwnPace({ course, only }: { course: CourseDetail; only: boolean }) {
  const user = useSession().data?.user;
  const enroll = useEnroll(course.id);
  const navigate = useNavigate();
  const learnUrl = `/dashboard/courses/${course.id}`;

  if (course.enrolled) {
    return (
      <p className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted">{t.own.enrolled}</span>
        <ActionLink to={learnUrl}>{t.own.classroom}</ActionLink>
      </p>
    );
  }
  if (!user) {
    return only ? (
      <AccountLinks slug={course.slug} label={t.own.register} />
    ) : (
      <p className="text-sm text-muted">
        {t.own.prefer} {t.own.body}
      </p>
    );
  }
  return (
    <>
      {!only && (
        <p className="text-sm text-muted">
          {t.own.prefer} {t.own.body}
        </p>
      )}
      <Button
        variant={only ? 'primary' : 'secondary'}
        className="w-full"
        pending={enroll.isPending}
        onClick={() => enroll.mutate(undefined, { onSuccess: () => void navigate(learnUrl) })}
      >
        {t.own.enroll}
      </Button>
      {enroll.isError && <Alert tone="error">{enroll.error.message}</Alert>}
    </>
  );
}

/** Both ways into a course: with a cohort, if one accepts applications, and alone. */
export function EnrollPanel({ course }: { course: CourseDetail }) {
  const { application } = course;
  const declined = application?.status === 'DECLINED';
  const current = application && !declined ? application : null;
  const cohorts = course.cohorts.filter(({ id }) => id !== application?.id);
  const withCohort = current !== null || cohorts.length > 0;

  const title = !withCohort
    ? t.own.title
    : !current
      ? t.cohort.title
      : current.status === 'APPROVED'
        ? t.cohort.approvedTitle
        : t.cohort.pendingTitle;

  return (
    <section
      aria-labelledby="enroll-heading"
      className="space-y-5 rounded-panel border border-line bg-white p-6 sm:p-8"
    >
      <div>
        <p className="eyebrow mb-2">{withCohort ? t.cohort.eyebrow : t.own.eyebrow}</p>
        <h2 id="enroll-heading" className="text-h3">
          {title}
        </h2>
        {!current && (
          <p className="mt-3 text-sm text-muted">{withCohort ? t.cohort.body : t.own.body}</p>
        )}
      </div>
      {declined && (
        <p className="rounded-card bg-sand p-4 text-sm">
          {t.cohort.declined.replace('{date}', formatDay(application.startsOn))}
        </p>
      )}
      {current ? (
        <Applied application={current} />
      ) : (
        <CohortChoice course={course} cohorts={cohorts} />
      )}
      <div className={`space-y-4 ${withCohort ? 'border-t border-line pt-5' : ''}`}>
        <OwnPace course={course} only={!withCohort} />
      </div>
    </section>
  );
}
