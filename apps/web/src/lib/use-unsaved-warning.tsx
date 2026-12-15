import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';
import { ConfirmDialog } from '../components/ui/dialog.tsx';

/**
 * Asks before leaving a form with unsaved changes. Call `allowLeaving` right before navigating
 * away after a successful save.
 */
export function useUnsavedWarning(dirty: boolean) {
  const leaving = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return {
    allowLeaving: () => {
      leaving.current = true;
    },
    warning: blocker.state === 'blocked' && (
      <ConfirmDialog
        title="Leave without saving?"
        confirmLabel="Discard changes"
        onConfirm={() => blocker.proceed()}
        onCancel={() => blocker.reset()}
      >
        <p>Your changes on this page will be lost.</p>
      </ConfirmDialog>
    ),
  };
}
