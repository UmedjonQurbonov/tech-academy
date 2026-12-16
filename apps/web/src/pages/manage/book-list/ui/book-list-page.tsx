import { zodResolver } from '@hookform/resolvers/zod';
import type { BookCollectionInput, ManagedCollection } from '@wta/shared';
import { bookCollectionInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import {
  useCreateItem,
  useManagedItem,
  useManagedItemChange,
  useManagedItems,
} from '@/entities/managed-item';
import { isNotFound } from '@/shared/api';
import type { SaveProps } from '@/shared/lib';
import { useSave } from '@/shared/lib';
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  NotFoundPage,
  PageHeader,
  PageMeta,
  QueryView,
  TextAreaField,
  TextField,
  TextLink,
} from '@/shared/ui';
import { BookPicker } from './book-picker.tsx';

const BackLink = () => (
  <p className="mb-4 text-sm">
    <TextLink to="/admin/book-lists">All reading lists</TextLink>
  </p>
);

function ListForm<T>({
  list,
  submitLabel,
  ...handlers
}: SaveProps<BookCollectionInput, T> & { list?: BookCollectionInput }) {
  const books = useManagedItems('books', 'pageSize=100');
  const form = useForm({
    resolver: zodResolver(bookCollectionInputSchema),
    defaultValues: {
      title: list?.title ?? '',
      summary: list?.summary ?? '',
      bookIds: list?.bookIds ?? [],
    },
  });
  const { errors, isSubmitting } = form.formState;
  const bookIds = useWatch({ control: form.control, name: 'bookIds' });
  const { save, saved, warning } = useSave(form, handlers);
  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
      <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
      <TextAreaField
        label="Summary"
        hint="Who is it for, and what connects the books?"
        rows={2}
        error={errors.summary?.message}
        {...form.register('summary')}
      />
      <QueryView query={books} lines={4}>
        {({ items }) => (
          <BookPicker
            books={items}
            value={bookIds}
            onChange={(ids) => form.setValue('bookIds', ids, { shouldDirty: true })}
          />
        )}
      </QueryView>
      {errors.bookIds?.message && <Alert tone="error">{errors.bookIds.message}</Alert>}
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && <Alert tone="success">The reading list is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}

export function NewBookListPage() {
  const navigate = useNavigate();
  const create = useCreateItem('book-lists');
  return (
    <div className="max-w-3xl">
      <PageMeta title="New reading list" />
      <BackLink />
      <PageHeader title="New reading list">
        Readers see it as soon as it has a published book.
      </PageHeader>
      <Card>
        <ListForm
          submitLabel="Create list"
          onSave={(input) => create.mutateAsync(input)}
          onSaved={({ id }) => void navigate(`/admin/book-lists/${id}`, { replace: true })}
        />
      </Card>
    </div>
  );
}

function ListEditor({ list }: { list: ManagedCollection }) {
  const navigate = useNavigate();
  const change = useManagedItemChange('book-lists', list.id);
  const remove = useManagedItemChange('book-lists', list.id);
  const [removing, setRemoving] = useState(false);
  return (
    <div className="max-w-3xl">
      <PageMeta title={`Edit: ${list.title}`} />
      <h1 className="mb-4 text-h1">{list.title}</h1>
      <div className="mb-10 flex flex-wrap gap-3">
        <ButtonLink to={`/reading-room?list=${list.slug}#library`} variant="secondary">
          View public page
        </ButtonLink>
        <Button variant="secondary" onClick={() => setRemoving(true)}>
          Delete list
        </Button>
      </div>
      <Card>
        <ListForm
          list={list}
          submitLabel="Save list"
          onSave={(body) => change.mutateAsync({ method: 'PATCH', body })}
        />
      </Card>
      {removing && (
        <ConfirmDialog
          title="Delete this reading list?"
          confirmLabel="Delete"
          pending={remove.isPending}
          error={remove.error}
          onCancel={() => setRemoving(false)}
          onConfirm={() =>
            remove.mutate(
              { method: 'DELETE' },
              { onSuccess: () => void navigate('/admin/book-lists', { replace: true }) },
            )
          }
        >
          <p>The books stay in the library. This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export function BookListPage() {
  const { listId = '' } = useParams();
  const list = useManagedItem('book-lists', listId);
  if (isNotFound(list.error)) return <NotFoundPage />;
  return (
    <>
      <BackLink />
      <QueryView query={list} lines={8}>
        {(data) => <ListEditor key={data.id} list={data} />}
      </QueryView>
    </>
  );
}
