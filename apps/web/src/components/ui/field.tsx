import { Eye, EyeOff } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { useId, useState } from 'react';

export const control =
  'w-full rounded-control border border-field bg-white px-3.5 py-2.5 text-base ' +
  'aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger';

interface FieldInfo {
  label: string;
  hint?: string;
  error?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export function Field({
  label,
  hint,
  error,
  children,
}: FieldInfo & { children: (props: ControlProps) => ReactNode }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, ...props }: FieldInfo & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => <input className={control} {...props} {...a11y} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  ...props
}: FieldInfo & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => <textarea className={control} rows={4} {...props} {...a11y} />}
    </Field>
  );
}

export function PasswordField({
  label,
  hint,
  error,
  ...props
}: FieldInfo & Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <div className="relative">
          <input
            className={`${control} pr-12`}
            type={visible ? 'text' : 'password'}
            {...props}
            {...a11y}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-control text-muted hover:text-plum"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
          >
            <Icon className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </Field>
  );
}
