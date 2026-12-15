import { zodResolver } from '@hookform/resolvers/zod';
import type { CohortInput } from '@wta/shared';
import { COHORT_LANGUAGES, cohortInputSchema, MAX_WEEKS } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { toOptions } from '../../lib/format.ts';
import type { SaveProps } from './use-save.ts';
import { useSave } from './use-save.ts';

/** The form holds numbers as text. An empty number of seats means that it is not limited. */
const formSchema = z
  .object({
    startsOn: z.string(),
    weeks: z.string(),
    weeklyHours: z.string(),
    language: z.enum(COHORT_LANGUAGES),
    schedule: z.string(),
    meetingUrl: z.string(),
    capacity: z.string(),
  })
  .transform((form) => ({
    ...form,
    weeks: Number(form.weeks),
    weeklyHours: Number(form.weeklyHours),
    capacity: form.capacity.trim() === '' ? null : Number(form.capacity),
  }))
  .pipe(cohortInputSchema);

interface CohortFormProps<T> extends SaveProps<CohortInput, T> {
  cohort?: CohortInput;
}

export function CohortForm<T>({ cohort, submitLabel, ...handlers }: CohortFormProps<T>) {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startsOn: cohort?.startsOn ?? '',
      weeks: cohort?.weeks.toString() ?? '',
      weeklyHours: cohort?.weeklyHours.toString() ?? '',
      language: cohort?.language ?? 'ENGLISH',
      schedule: cohort?.schedule ?? '',
      meetingUrl: cohort?.meetingUrl ?? '',
      capacity: cohort?.capacity?.toString() ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const { save, saved, warning } = useSave(form, handlers);

  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <TextField
          label="First day"
          hint="Also the last day to apply."
          type="date"
          error={errors.startsOn?.message}
          {...form.register('startsOn')}
        />
        <SelectField
          label="Language"
          options={toOptions(COHORT_LANGUAGES)}
          error={errors.language?.message}
          {...form.register('language')}
        />
        <TextField
          label="Weeks"
          type="number"
          min={1}
          max={MAX_WEEKS}
          error={errors.weeks?.message}
          {...form.register('weeks')}
        />
        <TextField
          label="Hours a week"
          hint="Meetings and study together."
          type="number"
          min={1}
          error={errors.weeklyHours?.message}
          {...form.register('weeklyHours')}
        />
      </div>
      <TextField
        label="Schedule"
        hint="Optional. Days, times and the time zone, for example: Tuesdays, 18:00 to 19:30, Dushanbe time."
        autoComplete="off"
        error={errors.schedule?.message}
        {...form.register('schedule')}
      />
      <TextField
        label="Meeting link"
        hint="Shown only to students with a place. You can add it later."
        type="url"
        placeholder="https://"
        error={errors.meetingUrl?.message}
        {...form.register('meetingUrl')}
      />
      <TextField
        label="Seats"
        hint="Leave empty if the number is not limited."
        type="number"
        min={1}
        error={errors.capacity?.message}
        {...form.register('capacity')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && <Alert tone="success">The cohort is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}
