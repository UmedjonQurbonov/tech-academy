import { zodResolver } from '@hookform/resolvers/zod';
import type { LessonContent, Submission } from '@wta/shared';
import { submissionInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Markdown } from '../../components/shared/markdown.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { ExternalLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDate, formatShortDay } from '../../lib/format.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';
import { useSubmitWork } from './queries.ts';

const t = text.lesson;
const tones = { SUBMITTED: 'neutral', CHANGES_REQUESTED: 'danger', ACCEPTED: 'success' } as const;

interface WorkFormProps {
  lessonId: string;
  submission: Submission | null;
  onSaved: () => void;
}

function WorkForm({ lessonId, submission, onSaved }: WorkFormProps) {
  const submit = useSubmitWork(lessonId);
  const form = useForm({
    resolver: zodResolver(submissionInputSchema),
    defaultValues: { text: submission?.text ?? '', link: submission?.link ?? '' },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const { warning } = useUnsavedWarning(isDirty);
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await submit.mutateAsync(values);
          form.reset(values);
          onSaved();
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <TextAreaField
        label={t.work}
        hint={t.workHint}
        rows={5}
        error={errors.text?.message}
        {...form.register('text')}
      />
      <TextField
        label={t.link}
        hint={t.linkHint}
        type="url"
        placeholder="https://"
        error={errors.link?.message}
        {...form.register('link')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" variant="dark" pending={isSubmitting}>
        {submission ? t.resubmit : t.submit}
      </Button>
      {warning}
    </form>
  );
}

function Feedback({ submission }: { submission: Submission }) {
  if (!submission.feedback) return null;
  return (
    <div className="rounded-card bg-lilac/60 p-5">
      <h3 className="mb-2 font-sans text-sm font-semibold">
        {submission.status === 'SUBMITTED' ? t.earlierFeedback : t.feedback}
      </h3>
      <p className="whitespace-pre-line wrap-anywhere">{submission.feedback}</p>
    </div>
  );
}

function Work({ submission }: { submission: Submission }) {
  return (
    <div className="border-t border-line pt-5">
      <h3 className="mb-2 font-sans text-sm font-semibold">{t.work}</h3>
      {submission.text && <p className="whitespace-pre-line wrap-anywhere">{submission.text}</p>}
      {submission.link && (
        <p className="mt-2">
          <ExternalLink href={submission.link}>{t.openLink}</ExternalLink>
        </p>
      )}
      <p className="mt-3 text-sm text-muted">
        {t.submittedOn} {formatDate(submission.submittedAt)}
      </p>
    </div>
  );
}

const isPast = (day: string) => day < new Date().toISOString().slice(0, 10);

/** The task of a lesson, the student's work on it and the teacher's answer. */
export function Assignment({ lesson }: { lesson: LessonContent }) {
  const { submission, dueOn, task, isAssignment } = lesson;
  const [editing, setEditing] = useState(false);
  const status = submission?.status;
  // A teacher may stop collecting work. What was handed in before stays readable.
  const open = isAssignment && status !== 'ACCEPTED';
  const showForm = open && (editing || !submission || status === 'CHANGES_REQUESTED');
  return (
    <section
      aria-labelledby="assignment-heading"
      className="space-y-5 rounded-card border border-line bg-cream p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="assignment-heading" className="text-h5">
          {t.assignment}
        </h2>
        {dueOn && status !== 'ACCEPTED' && (
          <Badge tone={isPast(dueOn) && !submission ? 'danger' : 'neutral'}>
            {isPast(dueOn) ? t.wasDue : t.due} {formatShortDay(dueOn)}
          </Badge>
        )}
      </div>
      <Markdown>{task}</Markdown>
      <p role="status" className="text-sm">
        {status ? (
          <Badge tone={tones[status]}>{t.states[status]}</Badge>
        ) : (
          <span className="text-muted">{t.notSubmitted}</span>
        )}
      </p>
      {submission && <Feedback submission={submission} />}
      {showForm ? (
        <WorkForm
          key={submission?.submittedAt}
          lessonId={lesson.id}
          submission={submission}
          onSaved={() => setEditing(false)}
        />
      ) : (
        submission && <Work submission={submission} />
      )}
      {open && !showForm && (
        <Button variant="secondary" onClick={() => setEditing(true)}>
          {t.edit}
        </Button>
      )}
    </section>
  );
}
