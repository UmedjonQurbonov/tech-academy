import { zodResolver } from '@hookform/resolvers/zod';
import type { Comment, ContentKind, Post } from '@wta/shared';
import { REPORT_REASONS, reportInputSchema } from '@wta/shared';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { ConfirmDialog, Dialog } from '../../components/ui/dialog.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useLike, useRemove, useReport } from './queries.ts';

const t = text.community;
const action =
  'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control px-2 text-sm font-medium ' +
  'text-muted hover:text-ink disabled:cursor-wait aria-pressed:text-primary';
const reasons = REPORT_REASONS.map((value) => ({ value, label: t.report.reasons[value] }));

function ReportDialog({
  kind,
  id,
  onClose,
}: {
  kind: ContentKind;
  id: string;
  onClose: () => void;
}) {
  const report = useReport();
  const form = useForm({
    resolver: zodResolver(reportInputSchema),
    // No reason is chosen at first, which the schema then asks for.
    defaultValues: { kind, id, reason: '' as 'OTHER', details: '' },
  });
  const { errors, isSubmitting } = form.formState;
  if (report.isSuccess) {
    return (
      <Dialog title={t.report.sentTitle} onCancel={onClose}>
        <p className="mt-4">{t.report.sent}</p>
        <Button className="mt-8" onClick={onClose}>
          {t.report.close}
        </Button>
      </Dialog>
    );
  }
  return (
    <Dialog title={t.report.title} onCancel={onClose}>
      <p className="mt-3 text-sm text-muted">{t.report.body}</p>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit(async (input) => {
          try {
            await report.mutateAsync(input);
          } catch (error) {
            showServerErrors(form, error);
          }
        })}
      >
        <SelectField
          label={t.report.reason}
          placeholder={t.report.choose}
          options={reasons}
          error={errors.reason?.message}
          {...form.register('reason')}
        />
        <TextAreaField
          label={t.report.details}
          hint={t.report.detailsHint}
          rows={3}
          error={errors.details?.message}
          {...form.register('details')}
        />
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t.report.cancel}
          </Button>
          <Button type="submit" pending={isSubmitting}>
            {t.report.send}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

interface ContentActionsProps {
  kind: ContentKind;
  item: Post | Comment;
  onRemoved?: () => void;
  /** Further actions after the likes. */
  children?: ReactNode;
}

/** Likes for everyone, deleting for the author and reporting for the others. */
export function ContentActions({ kind, item, onRemoved, children }: ContentActionsProps) {
  const like = useLike(kind, item.id);
  const remove = useRemove(kind, item.id);
  const [dialog, setDialog] = useState<'report' | 'remove'>();
  const close = () => setDialog(undefined);
  const isPost = kind === 'posts';
  return (
    <div className="-ml-2">
      <div className="flex flex-wrap items-center gap-x-3">
        <button
          type="button"
          className={action}
          aria-pressed={item.liked}
          disabled={like.isPending}
          onClick={() => like.mutate(!item.liked)}
        >
          <Icon name={item.liked ? 'favorite_fill' : 'favorite'} className="size-4" />
          {t.like}
          <span className="mono">{item.likeCount}</span>
        </button>
        {children}
        {item.isMine ? (
          <button type="button" className={action} onClick={() => setDialog('remove')}>
            <Icon name="delete" className="size-4" />
            {t.remove}
          </button>
        ) : (
          <button type="button" className={action} onClick={() => setDialog('report')}>
            <Icon name="flag" className="size-4" />
            {t.report.action}
          </button>
        )}
      </div>
      {like.isError && <Alert tone="error">{like.error.message}</Alert>}
      {dialog === 'report' && <ReportDialog kind={kind} id={item.id} onClose={close} />}
      {dialog === 'remove' && (
        <ConfirmDialog
          title={isPost ? t.removePostTitle : t.removeCommentTitle}
          confirmLabel={t.remove}
          cancelLabel={t.keep}
          pending={remove.isPending}
          error={remove.error}
          onCancel={close}
          onConfirm={() => remove.mutate(undefined, { onSuccess: onRemoved ?? close })}
        >
          <p>{isPost ? t.removePostBody : t.removeCommentBody}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export const actionStyle = action;
