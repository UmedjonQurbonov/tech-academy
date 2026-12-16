import type { ReactNode } from 'react';
import { useId, useLayoutEffect, useRef } from 'react';
import { Alert } from './alert.tsx';
import { Button } from './button.tsx';
import { commonText } from '../../i18n/index.ts';

interface DialogProps {
  title: string;
  onCancel: () => void;
  children: ReactNode;
}

/** A modal window. Render it to open it. The browser traps focus and returns it on close. */
export function Dialog({ title, onCancel, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-card bg-white p-6 text-ink backdrop:bg-ink/50 sm:p-8"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId} className="text-h3">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

interface ConfirmDialogProps extends DialogProps {
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  pending?: boolean;
  error?: Error | null;
}

export function ConfirmDialog({
  confirmLabel,
  cancelLabel = commonText().cancel,
  onConfirm,
  pending,
  error,
  children,
  ...dialog
}: ConfirmDialogProps) {
  return (
    <Dialog {...dialog}>
      <div className="mt-4 space-y-4">{children}</div>
      {error && (
        <div className="mt-4">
          <Alert tone="error">{error.message}</Alert>
        </div>
      )}
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={dialog.onCancel}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} pending={pending}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
