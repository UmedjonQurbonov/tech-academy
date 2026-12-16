import type { ManagedBook } from '@wta/shared';
import { useNavigate, useParams } from 'react-router';
import {
  StatusBadge,
  useCreateItem,
  useManagedItem,
  useManagedItemChange,
} from '@/entities/managed-item';
import { StatusPanel } from '@/features/change-status';
import { isNotFound } from '@/shared/api';
import { plural } from '@/shared/lib';
import { Card, NotFoundPage, PageHeader, PageMeta, QueryView, TextLink } from '@/shared/ui';
import { BookForm } from './book-form.tsx';

const BackLink = () => (
  <p className="mb-4 text-sm">
    <TextLink to="/admin/books">All books</TextLink>
  </p>
);

export function NewBookPage() {
  const navigate = useNavigate();
  const create = useCreateItem('books');
  return (
    <div className="max-w-3xl">
      <PageMeta title="New book" />
      <BackLink />
      <PageHeader title="New book">
        It starts as a draft that only moderators and administrators can see.
      </PageHeader>
      <Card>
        <BookForm
          submitLabel="Create draft"
          onSave={(input) => create.mutateAsync(input)}
          onSaved={({ id }) => void navigate(`/admin/books/${id}`, { replace: true })}
        />
      </Card>
    </div>
  );
}

function BookEditor({ book }: { book: ManagedBook }) {
  const update = useManagedItemChange('books', book.id);
  const status = useManagedItemChange('books', book.id);
  const isPublished = book.status === 'PUBLISHED';
  return (
    <div className="max-w-3xl">
      <PageMeta title={`Edit: ${book.title}`} />
      <h1 className="mb-4 text-h1">{book.title}</h1>
      <StatusPanel
        badge={<StatusBadge status={book.status} />}
        info={`${plural(book.readerCount, 'reader')}, ${plural(book.noteCount, 'note')}`}
        title={book.title}
        isDraft={book.status === 'DRAFT'}
        change={status}
        viewUrl={isPublished ? `/reading-room/${book.slug}` : undefined}
        publishLabel={
          isPublished ? undefined : book.status === 'DRAFT' ? 'Publish' : 'Publish again'
        }
        stop={
          isPublished
            ? {
                status: 'ARCHIVED',
                label: 'Archive',
                title: 'Archive this book?',
                text: 'It will leave the library together with its notes. Nothing is deleted, and you can publish it again.',
              }
            : undefined
        }
        listUrl="/admin/books"
      />
      <Card aria-labelledby="details-heading">
        <h2 id="details-heading" className="mb-6 text-h3">
          Book details
        </h2>
        <BookForm
          book={book}
          submitLabel="Save details"
          onSave={(body) => update.mutateAsync({ method: 'PATCH', body })}
        />
      </Card>
    </div>
  );
}

export function BookPage() {
  const { bookId = '' } = useParams();
  const book = useManagedItem('books', bookId);
  if (isNotFound(book.error)) return <NotFoundPage />;
  return (
    <>
      <BackLink />
      <QueryView query={book} lines={10}>
        {(data) => <BookEditor key={data.id} book={data} />}
      </QueryView>
    </>
  );
}
