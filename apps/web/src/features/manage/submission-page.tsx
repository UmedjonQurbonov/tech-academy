import { zodResolver } from '@hookform/resolvers/zod';
import type { ReceivedSubmission, ReviewInput } from '@wta/shared';
import { reviewSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDate, formatDay } from '../../lib/format.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';
import { useReceivedSubmission, useReview } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';

function ReviewForm({ submission }: { submission: ReceivedSubmission }) {
  const review = useReview(submission.id);
  const form = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      status: 'ACCEPTED',
      feedback: submission.feedback,
      submittedAt: submission.submittedAt,
    },
  });
  const { errors, dirtyFields, isSubmitting } = form.formState;
  const { warning } = useUnsavedWarning(Boolean(dirtyFields.feedback));
  const send = (status: ReviewInput['status']) => {
    form.setValue('status', status);
    void form.handleSubmit(async (values) => {
      try {
        await review.mutateAsync(values);
        form.reset(values);
      } catch (error) {
        showServerErrors(form, error);
      }
    })();
  };
  return (
    <form noValidate className="space-y-6" onSubmit={(event) => event.preventDefault()}>
      <TextAreaField
        label="Your answer"
        hint="What works well, and what to try next? Needed when you ask for changes."
        rows={7}
        error={errors.feedback?.message}
        {...form.register('feedback')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {review.isSuccess && !dirtyFields.feedback && (
        <Alert tone="success">Your answer is saved. The student gets an email about it.</Alert>
      )}
      <div className="flex flex-wrap gap-3">
        <Button pending={isSubmitting} onClick={() => send('ACCEPTED')}>
          Accept work
        </Button>
        <Button
          variant="secondary"
          disabled={isSubmitting}
          onClick={() => send('CHANGES_REQUESTED')}
        >
          Ask for changes
        </Button>
      </div>
      {warning}
    </form>
  );
}

function SubmissionView({ submission }: { submission: ReceivedSubmission }) {
  const { studentName, lessonTitle, course, task, text, link, submittedAt, dueOn } = submission;
  const late = dueOn !== null && submittedAt.slice(0, 10) > dueOn;
  return (
    <>
      <PageMeta title={`${studentName}: ${lessonTitle}`} />
      <h1 className="text-h1 wrap-anywhere">{studentName}</h1>
      <p className="mt-3 text-lg text-muted">
        {lessonTitle}, {course.title}
      </p>
      <p className="mt-4 mb-10 flex flex-wrap items-center gap-3 text-sm text-muted">
        <StatusBadge status={submission.status} />
        Submitted on {formatDate(submittedAt)}
        {dueOn && `, due ${formatDay(dueOn)}${late ? ' (late)' : ''}`}
      </p>
      <div className="grid items-start gap-12 xl:grid-cols-2">
        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="mb-4 text-h3">Work</h2>
            <div className="space-y-4 rounded-card border border-line bg-white p-6">
              {text && <p className="whitespace-pre-line wrap-anywhere">{text}</p>}
              {link && (
                <p className="wrap-anywhere">
                  <ExternalLink href={link}>{link}</ExternalLink>
                </p>
              )}
            </div>
          </section>
          <section>
            <h2 className="mb-4 text-h3">Task</h2>
            <Markdown>{task}</Markdown>
          </section>
        </div>
        <Card aria-labelledby="review-heading">
          <h2 id="review-heading" className="mb-6 text-h3">
            Answer
          </h2>
          <ReviewForm key={submittedAt} submission={submission} />
        </Card>
      </div>
    </>
  );
}

export function SubmissionPage() {
  const { submissionId = '' } = useParams();
  const submission = useReceivedSubmission(submissionId);
  if (isNotFound(submission.error)) return <NotFoundPage />;
  return (
    <>
      <p className="mb-4 text-sm">
        <TextLink to="/admin/submissions">All student work</TextLink>
      </p>
      <QueryView query={submission} lines={10}>
        {(data) => <SubmissionView submission={data} />}
      </QueryView>
    </>
  );
}
