import type { MyCohort } from '@wta/shared';
import { useState } from 'react';
import { useCohortApplication } from '@/entities/cohort';
import { text } from '@/shared/i18n';
import { Button, ConfirmDialog } from '@/shared/ui';

/** Takes back an application, or a place that the teacher has already given. */
export function WithdrawButton({ cohort }: { cohort: MyCohort }) {
  const [confirming, setConfirming] = useState(false);
  const withdraw = useCohortApplication();
  const approved = cohort.status === 'APPROVED';
  const label = approved ? text.course.cohort.leave : text.course.cohort.withdraw;
  return (
    <>
      <Button
        variant="secondary"
        size="small"
        aria-label={`${label}: ${cohort.course.title}`}
        onClick={() => {
          withdraw.reset();
          setConfirming(true);
        }}
      >
        {label}
      </Button>
      {confirming && (
        <ConfirmDialog
          title={approved ? text.cohorts.leaveTitle : text.cohorts.withdrawTitle}
          confirmLabel={label}
          pending={withdraw.isPending}
          error={withdraw.error}
          onCancel={() => setConfirming(false)}
          onConfirm={() =>
            withdraw.mutate({ cohortId: cohort.id }, { onSuccess: () => setConfirming(false) })
          }
        >
          <p>{approved ? text.cohorts.leaveBody : text.cohorts.withdrawBody}</p>
        </ConfirmDialog>
      )}
    </>
  );
}
