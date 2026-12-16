import type { BookDetail } from '@wta/shared';
import { useParams } from 'react-router';
import { BookCover, CollectionLinks, describeReading } from '@/entities/book';
import { SalonCard } from '@/entities/event';
import { useSession } from '@/entities/session';
import { SaveButton } from '@/features/save-bookmark';
import { isNotFound } from '@/shared/api';
import { text } from '@/shared/i18n';
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Markdown,
  NotFoundPage,
  PageMeta,
  ProgressBar,
  QueryView,
  SelectField,
  TextLink,
} from '@/shared/ui';
import { useBook, useReadingChange } from '../api/queries.ts';
import { BookNotes } from './book-notes.tsx';

const t = text.books.book;

function Progress({ book }: { book: BookDetail }) {
  const user = useSession().data?.user;
  const change = useReadingChange(book.id);
  const { reading, chapters } = book;
  const options = [
    { value: '0', label: t.justStarted },
    ...Array.from({ length: chapters }, (_, index) => ({
      value: String(index + 1),
      label: `${t.chapter} ${index + 1}`,
    })),
  ];
  return (
    <section className="rounded-card border border-line bg-white p-6">
      <h2 className="mb-4 text-h4">{t.progress}</h2>
      {!user ? (
        <ButtonLink to="/login" state={{ from: `/reading-room/${book.slug}` }} variant="secondary">
          {t.signIn}
        </ButtonLink>
      ) : reading ? (
        <div className="space-y-5">
          <ProgressBar
            done={reading.chapter}
            total={chapters}
            label={t.progressLabel}
            text={describeReading(reading, chapters)}
          />
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-52">
              <SelectField
                label={t.upTo}
                options={options}
                value={String(reading.chapter)}
                disabled={change.isPending}
                onChange={(event) => change.mutate(Number(event.target.value))}
              />
            </div>
            <Button
              variant="secondary"
              disabled={change.isPending}
              onClick={() => change.mutate(null)}
            >
              {t.remove}
            </Button>
          </div>
        </div>
      ) : (
        <Button pending={change.isPending} onClick={() => change.mutate(0)}>
          {t.start}
        </Button>
      )}
      {change.isError && (
        <div className="mt-4">
          <Alert tone="error">{change.error.message}</Alert>
        </div>
      )}
    </section>
  );
}

function BookView({ book }: { book: BookDetail }) {
  return (
    <div className="container-page py-12">
      <PageMeta title={book.title} description={book.summary} />
      <p className="mb-8 text-sm">
        <TextLink to="/reading-room">{t.back}</TextLink>
      </p>
      <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-[373fr_795fr]">
        <div className="space-y-5">
          <BookCover book={book} size="large" />
          <div className="max-w-sm space-y-3">
            <SaveButton kind="books" id={book.id} />
          </div>
        </div>
        <div className="space-y-8">
          <div>
            <p className="flex flex-wrap items-center gap-3">
              {book.isPick && <Badge tone="dark">{text.books.monthBadge}</Badge>}
              <Badge>{text.books.categories[book.category]}</Badge>
              <span className="mono text-muted">
                {book.chapters} {t.chapters}
              </span>
            </p>
            <h1 className="mt-5 text-h1">{book.title}</h1>
            <p className="mt-2 text-lg font-medium">{book.author}</p>
            <p className="mt-5 max-w-2xl text-lg text-muted">{book.summary}</p>
          </div>
          <section>
            <h2 className="mb-4 text-h4">{t.about}</h2>
            <Markdown>{book.description}</Markdown>
          </section>
          {book.aboutAuthor && (
            <section className="rounded-card border border-line bg-white p-6">
              <h2 className="eyebrow mb-3 font-sans">{t.author}</h2>
              <p>{book.aboutAuthor}</p>
            </section>
          )}
          <div className="grid gap-6 md:grid-cols-2">
            <Progress book={book} />
            {book.salon && <SalonCard event={book.salon} />}
          </div>
        </div>
      </div>
      <div className="mt-16 grid items-start gap-x-8 gap-y-12 lg:grid-cols-[795fr_373fr]">
        <BookNotes book={book} />
        <div className="space-y-10">
          {book.topics.length > 0 && (
            <section className="on-dark rounded-card bg-ink p-6 text-white">
              <h2 className="eyebrow mb-5 font-sans text-lilac-text">{t.topics}</h2>
              <ul className="space-y-5">
                {book.topics.map((topic) => (
                  <li
                    key={topic}
                    className="border-t border-line-dark pt-5 font-serif text-lg italic first:border-0 first:pt-0"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {book.collections.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 font-sans">{text.books.lists.related}</h2>
              <CollectionLinks items={book.collections} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export function BookPage() {
  const { slug = '' } = useParams();
  const book = useBook(slug);
  if (isNotFound(book.error)) return <NotFoundPage />;
  return book.data ? (
    <BookView key={book.data.id} book={book.data} />
  ) : (
    <div className="container-page py-12">
      <QueryView query={book} lines={8}>
        {() => null}
      </QueryView>
    </div>
  );
}
