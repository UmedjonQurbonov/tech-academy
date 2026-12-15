import { zodResolver } from '@hookform/resolvers/zod';
import type { CareerPathSummary, CourseInput } from '@wta/shared';
import { COURSE_FORMATS, COURSE_LEVELS, courseInputSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { toOptions } from '../../lib/format.ts';
import type { SaveProps } from './use-save.ts';
import { useSave } from './use-save.ts';

const toLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** The form edits outcomes as one text, a line each. The API takes a list. */
const formSchema = courseInputSchema.extend({
  outcomes: z.string().transform((text, context) => {
    const result = courseInputSchema.shape.outcomes.safeParse(toLines(text));
    if (result.success) return result.data;
    context.addIssue({ code: 'custom', message: result.error.issues[0]?.message });
    return z.NEVER;
  }),
});

interface CourseFormProps<T> extends SaveProps<CourseInput, T> {
  paths: CareerPathSummary[];
  course?: CourseInput;
}

export function CourseForm<T>({ paths, course, submitLabel, ...handlers }: CourseFormProps<T>) {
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
  const { errors, isSubmitting } = form.formState;
  const { save, saved, warning } = useSave(form, handlers);

  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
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
          options={toOptions(COURSE_LEVELS)}
          error={errors.level?.message}
          {...form.register('level')}
        />
        <SelectField
          label="Format"
          options={toOptions(COURSE_FORMATS)}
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
      {saved && <Alert tone="success">Course details are saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}
