import { useState } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';

export interface SaveProps<Input, Saved> {
  submitLabel: string;
  /** Saves the item. Anything it throws is shown in the form. */
  onSave: (input: Input) => Promise<Saved>;
  /** Runs after saving, when leaving the page no longer loses changes. */
  onSaved?: (saved: Saved) => void;
}

/** What every editing form does when it is submitted, and the warning about unsaved changes. */
export function useSave<Values extends FieldValues, Input, Saved>(
  form: UseFormReturn<Values, unknown, Input>,
  { onSave, onSaved }: Pick<SaveProps<Input, Saved>, 'onSave' | 'onSaved'>,
) {
  const { isDirty } = form.formState;
  const [saved, setSaved] = useState(false);
  const { warning, allowLeaving } = useUnsavedWarning(isDirty);

  const save = async (input: Input) => {
    try {
      const result = await onSave(input);
      if (onSaved) {
        allowLeaving();
        onSaved(result);
      } else {
        form.reset(form.getValues());
        setSaved(true);
      }
    } catch (error) {
      showServerErrors(form, error);
    }
  };
  return { save, saved: saved && !isDirty, warning };
}
