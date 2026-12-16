import { zodResolver } from '@hookform/resolvers/zod';
import type { EventInput, ManagedBookListItem } from '@wta/shared';
import { EVENT_TYPES, eventInputSchema, fromWallTime, toWallTime } from '@wta/shared';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { toOptions } from '../../lib/format.ts';
import { useManagedItems } from './queries.ts';
import type { SaveProps } from './use-save.ts';
import { useSave } from './use-save.ts';

const toMoment = (wallTime: string, timeZone: string) =>
  fromWallTime(wallTime, timeZone)?.toISOString() ?? '';

/** The form edits times as the clock in the event's time zone shows them. The API takes moments. */
const formSchema = z
  .object({
    title: z.string(),
    summary: z.string(),
    description: z.string(),
    type: z.enum(EVENT_TYPES),
    /** "true" or "false", because a select field holds text. */
    isOnline: z.string(),
    place: z.string(),
    joinUrl: z.string(),
    startsAt: z.string(),
    endsAt: z.string(),
    timeZone: z.string(),
    capacity: z.string(),
    bookId: z.string(),
  })
  .transform((form) => ({
    ...form,
    isOnline: form.isOnline === 'true',
    startsAt: toMoment(form.startsAt, form.timeZone),
    endsAt: toMoment(form.endsAt, form.timeZone),
    capacity: form.capacity.trim() === '' ? null : Number(form.capacity),
    bookId: form.bookId || null,
  }))
  .pipe(eventInputSchema);

const ownTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

interface EventFormProps<T> extends SaveProps<EventInput, T> {
  event?: EventInput;
}

function LoadedForm<T>({
  books,
  event,
  submitLabel,
  ...handlers
}: EventFormProps<T> & { books: ManagedBookListItem[] }) {
  const timeZone = event?.timeZone ?? ownTimeZone;
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: event?.title ?? '',
      summary: event?.summary ?? '',
      description: event?.description ?? '',
      type: event?.type ?? 'WORKSHOP',
      isOnline: event?.isOnline === false ? 'false' : 'true',
      place: event?.place ?? '',
      joinUrl: event?.joinUrl ?? '',
      startsAt: event ? toWallTime(event.startsAt, timeZone) : '',
      endsAt: event ? toWallTime(event.endsAt, timeZone) : '',
      timeZone,
      capacity: event?.capacity?.toString() ?? '',
      bookId: event?.bookId ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const isOnline = useWatch({ control: form.control, name: 'isOnline' }) === 'true';
  const { save, saved, warning } = useSave(form, handlers);
  // The browser's list may spell the current zone differently or leave it out.
  const timeZones = [...new Set([timeZone, 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort();

  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
      <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
      <TextAreaField
        label="Summary"
        hint="One or two sentences for the list of events."
        rows={2}
        error={errors.summary?.message}
        {...form.register('summary')}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          label="Type"
          options={toOptions(EVENT_TYPES)}
          error={errors.type?.message}
          {...form.register('type')}
        />
        <SelectField
          label="Place"
          options={[
            { value: 'true', label: 'Online' },
            { value: 'false', label: 'In person' },
          ]}
          {...form.register('isOnline')}
        />
      </div>
      {isOnline ? (
        <TextField
          label="Link to join"
          hint="Shown only to people who registered. You can add it later."
          type="url"
          placeholder="https://"
          error={errors.joinUrl?.message}
          {...form.register('joinUrl')}
        />
      ) : (
        <TextField
          label="Address"
          autoComplete="off"
          error={errors.place?.message}
          {...form.register('place')}
        />
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          label="Starts"
          type="datetime-local"
          error={errors.startsAt?.message}
          {...form.register('startsAt')}
        />
        <TextField
          label="Ends"
          type="datetime-local"
          error={errors.endsAt?.message}
          {...form.register('endsAt')}
        />
      </div>
      <SelectField
        label="Time zone"
        hint="The times above are in this time zone."
        options={timeZones.map((value) => ({ value, label: value.replaceAll('_', ' ') }))}
        error={errors.timeZone?.message}
        {...form.register('timeZone')}
      />
      <TextField
        label="Seats"
        hint="Leave empty if the number is not limited."
        type="number"
        min={1}
        error={errors.capacity?.message}
        {...form.register('capacity')}
      />
      <SelectField
        label="Book"
        hint="For meetings of The Reading Room. They appear there and on the page of the book."
        placeholder="Not about a book"
        options={books.map(({ id, title }) => ({ value: id, label: title }))}
        error={errors.bookId?.message}
        {...form.register('bookId')}
      />
      <TextAreaField
        label="About the event"
        hint="Markdown works here. Needed for publishing."
        rows={7}
        error={errors.description?.message}
        {...form.register('description')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && <Alert tone="success">The event is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}

/** Archived books stay in the list, or saving an old event would lose its book. */
export function EventForm<T>(props: EventFormProps<T>) {
  const books = useManagedItems('books', 'pageSize=100');
  return (
    <QueryView query={books} lines={8}>
      {({ items }) => (
        <LoadedForm books={items.filter(({ status }) => status !== 'DRAFT')} {...props} />
      )}
    </QueryView>
  );
}
