import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import type { ItemChange } from './queries.ts';

interface StatusPanelProps {
  badge: ReactNode;
  info: string;
  title: string;
  isDraft: boolean;
  change: ItemChange;
  /** The public page, once visitors can open it. */
  viewUrl?: string;
  /** The label of the button that publishes. Without it there is no such button. */
  publishLabel?: string;
  /** Takes a published item back: archives, cancels or closes it. */
  stop?: { status: string; label: string; title: string; text: string; cancelLabel?: string };
  /** Where to go after deleting a draft. */
  listUrl: string;
}

/** The status of something an author publishes, and what can be done with it now. */
export function StatusPanel(props: StatusPanelProps) {
  const { badge, info, title, isDraft, change, viewUrl, publishLabel, stop, listUrl } = props;
  const navigate = useNavigate();
  const [action, setAction] = useState<'publish' | 'stop' | 'delete'>();
  const setStatus = (status: string, onSuccess?: () => void) =>
    change.mutate({ method: 'POST', path: '/status', body: { status } }, { onSuccess });
  const start = (next: typeof action) => {
    change.reset();
    setAction(next);
  };
  const dialog = {
    pending: change.isPending,
    error: change.error,
    onCancel: () => start(undefined),
  };

  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {badge}
        <span className="mr-auto text-sm text-muted">{info}</span>
        {viewUrl && (
          <ButtonLink to={viewUrl} variant="secondary">
            View public page
          </ButtonLink>
        )}
        {stop && (
          <Button variant="secondary" onClick={() => start('stop')}>
            {stop.label}
          </Button>
        )}
        {isDraft && (
          <Button variant="secondary" onClick={() => start('delete')}>
            Delete draft
          </Button>
        )}
        {publishLabel && (
          <Button
            pending={action === 'publish' && change.isPending}
            onClick={() => {
              setAction('publish');
              setStatus('PUBLISHED');
            }}
          >
            {publishLabel}
          </Button>
        )}
      </div>
      {action === 'publish' && change.error && <Alert tone="error">{change.error.message}</Alert>}

      {action === 'stop' && stop && (
        <ConfirmDialog
          {...dialog}
          title={stop.title}
          confirmLabel={stop.label}
          cancelLabel={stop.cancelLabel}
          onConfirm={() => setStatus(stop.status, () => setAction(undefined))}
        >
          <p>{stop.text}</p>
        </ConfirmDialog>
      )}
      {action === 'delete' && (
        <ConfirmDialog
          {...dialog}
          title="Delete this draft?"
          confirmLabel="Delete"
          onConfirm={() =>
            change.mutate(
              { method: 'DELETE' },
              { onSuccess: () => void navigate(listUrl, { replace: true }) },
            )
          }
        >
          <p>&quot;{title}&quot; and everything in it will be deleted. This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
