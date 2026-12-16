import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { ApiError } from '@/shared/api';
import { commonText } from '@/shared/i18n';

/** Shows server errors next to their fields, and anything else above the form. */
export function showServerErrors<T extends FieldValues, Output = T>(
  form: UseFormReturn<T, unknown, Output>,
  error: unknown,
) {
  const values = form.getValues();
  const fields =
    error instanceof ApiError
      ? Object.entries(error.fields).filter(([name]) => name in values)
      : [];
  fields.forEach(([name, message], index) => {
    form.setError(name as Path<T>, { message }, { shouldFocus: index === 0 });
  });
  if (fields.length === 0) {
    const message = error instanceof Error ? error.message : commonText().wrong;
    form.setError('root', { message });
  }
}

/** The message about a list that is edited as one text: about the list or about its first bad item. */
export function listError(error: unknown): string | undefined {
  const errors = Array.isArray(error) ? (error as unknown[]) : [error];
  const first = errors.find(Boolean) as { message?: string } | undefined;
  return first?.message;
}
