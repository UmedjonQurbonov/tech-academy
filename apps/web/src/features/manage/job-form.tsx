import { zodResolver } from '@hookform/resolvers/zod';
import type { CareerPathSummary, JobInput } from '@wta/shared';
import { JOB_LEVELS, JOB_TYPES, JOB_WORKPLACES, jobInputSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { toOptions } from '../../lib/format.ts';
import type { SaveProps } from './use-save.ts';
import { useSave } from './use-save.ts';

/** An empty date field means that the job has no last day. */
const formSchema = jobInputSchema.extend({
  closesOn: z
    .string()
    .transform((value) => value || null)
    .pipe(jobInputSchema.shape.closesOn),
});

interface JobFormProps<T> extends SaveProps<JobInput, T> {
  paths: CareerPathSummary[];
  job?: JobInput;
}

export function JobForm<T>({ paths, job, submitLabel, ...handlers }: JobFormProps<T>) {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: job?.title ?? '',
      company: job?.company ?? '',
      summary: job?.summary ?? '',
      description: job?.description ?? '',
      careerPathId: job?.careerPathId ?? '',
      type: job?.type ?? 'FULL_TIME',
      level: job?.level ?? 'JUNIOR',
      workplace: job?.workplace ?? 'ON_SITE',
      location: job?.location ?? '',
      applyUrl: job?.applyUrl ?? '',
      closesOn: job?.closesOn ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const { save, saved, warning } = useSave(form, handlers);

  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
      <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
      <TextField
        label="Employer"
        autoComplete="off"
        error={errors.company?.message}
        {...form.register('company')}
      />
      <TextAreaField
        label="Summary"
        hint="One or two sentences for the list of jobs."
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
        <SelectField label="Type" options={toOptions(JOB_TYPES)} {...form.register('type')} />
        <SelectField label="Level" options={toOptions(JOB_LEVELS)} {...form.register('level')} />
        <SelectField
          label="Workplace"
          options={toOptions(JOB_WORKPLACES)}
          {...form.register('workplace')}
        />
        <TextField
          label="City or country"
          autoComplete="off"
          error={errors.location?.message}
          {...form.register('location')}
        />
      </div>
      <TextField
        label="Last day to apply"
        hint="Optional. The job closes by itself after this day."
        type="date"
        error={errors.closesOn?.message}
        {...form.register('closesOn')}
      />
      <TextField
        label="Employer's application page"
        hint="Optional. Without it people apply here, and you see their applications."
        type="url"
        placeholder="https://"
        error={errors.applyUrl?.message}
        {...form.register('applyUrl')}
      />
      <TextAreaField
        label="About the job"
        hint="Markdown works here. Needed for publishing."
        rows={9}
        error={errors.description?.message}
        {...form.register('description')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && <Alert tone="success">The job is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}
