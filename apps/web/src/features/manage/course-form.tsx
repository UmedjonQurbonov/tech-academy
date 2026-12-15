import { zodResolver } from '@hookform/resolvers/zod';
import type { CareerPathSummary, CourseInput } from '@wta/shared';
import { COURSE_FORMATS, COURSE_LEVELS, courseInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatEnum } from '../../lib/format.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';

const toLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** The form edits outcomes as one text, a line each. The API takes a list. */
const formSchema = courseInputSchema.omit({ outcomes: true }).extend({
  outcomes: z.string().superRefine((text, context) => {
    const result = courseInputSchema.shape.outcomes.safeParse(toLines(text));
    const message = result.error?.issues[0]?.message;
    if (message) context.addIssue({ code: 'custom', message });
  }),
});

interface CourseFormProps<T> {
  paths: CareerPathSummary[];
  course?: CourseInput;
  submitLabel: string;
  /** Saves the course. Anything it throws is shown in the form. */
  onSave: (input: CourseInput) => Promise<T>;
  /** Runs after saving, when leaving the page no longer loses changes. */
  onSaved?: (saved: T) => void;
}

export function CourseForm<T>({ paths, course, submitLabel, onSave, onSaved }: CourseFormProps<T>) {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: course?.title ?? '',
      summary: course?.summary ?? '',
      description: course?.description ?? '',
      outcomes: course?.outcomes.join('\n') ?? '',
      careerPathId: course?.careerPathId ?? '',
      level: course?.level ?? 'BEGINNER',
      format: course?.format ?? 'READING',
    },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const [saved, setSaved] = useState(false);
  const { warning, allowLeaving } = useUnsavedWarning(isDirty);

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          const result = await onSave({ ...values, outcomes: toLines(values.outcomes) });
          if (onSaved) {
            allowLeaving();
            onSaved(result);
          } else {
            form.reset(values);
            setSaved(true);
          }
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
      <TextAreaField
        label="Summary"
        hint="One or two sentences for the catalogue."
        rows={2}
        error={errors.summary?.message}
        {...form.register('summary')}
      />
      <SelectField
        label="Career path"
        placeholder="Choose"
        options={paths.map((path) => ({ value: path.id, label: path.title }))}
        error={errors.careerPathId?.message}
        {...form.register('careerPathId')}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          label="Level"
          options={COURSE_LEVELS.map((value) => ({ value, label: formatEnum(value) }))}
          error={errors.level?.message}
          {...form.register('level')}
        />
        <SelectField
          label="Format"
          options={COURSE_FORMATS.map((value) => ({ value, label: formatEnum(value) }))}
          error={errors.format?.message}
          {...form.register('format')}
        />
      </div>
      <TextAreaField
        label="What students will be able to do"
        hint="One outcome per line, up to 8. Needed for publishing."
        error={errors.outcomes?.message}
        {...form.register('outcomes')}
      />
      <TextAreaField
        label="About the course"
        hint="Markdown works here. Needed for publishing."
        rows={7}
        error={errors.description?.message}
        {...form.register('description')}
      />
      {/* Next to the button: the top of this long form is usually out of sight. */}
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && !isDirty && <Alert tone="success">Course details are saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}
