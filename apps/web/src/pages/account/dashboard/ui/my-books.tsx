import type { BookCard, Reading } from '@wta/shared';
import { describeReading, useMyReading } from '@/entities/book';
import { useBookmarks } from '@/entities/bookmark';
import { text } from '@/shared/i18n';
import { ActionLink, Badge, ProgressBar } from '@/shared/ui';

const t = text.dashboard;
const SHOWN = 3;
const tones = { reading: 'neutral', saved: 'muted', finished: 'success' } as const;

interface MyBook {
  book: BookCard;
  status: keyof typeof tones;
  reading?: Reading;
}

/** Open books first, then those saved for later, then those that are finished. */
export function MyBooks() {
  const readings = useMyReading().data ?? [];
  const saved = useBookmarks().data?.books ?? [];
  const started = new Set(readings.map(({ book }) => book.id));
  const withStatus = (isFinished: boolean): MyBook[] =>
    readings
      .filter(({ finishedAt }) => Boolean(finishedAt) === isFinished)
      .map(({ book, ...reading }) => ({
        book,
        reading,
        status: isFinished ? 'finished' : 'reading',
      }));
  const books: MyBook[] = [
    ...withStatus(false),
    ...saved
      .filter(({ id }) => !started.has(id))
      .map((book) => ({ book, status: 'saved' as const })),
    ...withStatus(true),
  ];
  if (books.length === 0) return null;

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-h4">{t.books}</h2>
        <ActionLink to="/reading-room">{t.library}</ActionLink>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.slice(0, SHOWN).map(({ book, status, reading }) => (
          <li
            key={book.id}
            className="flex flex-col items-start rounded-card border border-line bg-white p-6"
          >
            <Badge tone={tones[status]}>{t.bookStatus[status]}</Badge>
            <h3 className="mt-4 text-h5">{book.title}</h3>
            <p className="mt-1 mb-5 text-sm text-muted">{book.author}</p>
            <div className="mt-auto w-full space-y-4">
              {status === 'reading' && reading && (
                <ProgressBar
                  done={reading.chapter}
                  total={book.chapters}
                  label={`${text.books.book.progressLabel}: ${book.title}`}
                  text={describeReading(reading, book.chapters)}
                />
              )}
              <ActionLink to={`/reading-room/${book.slug}`}>
                {t.bookAction[status]}
                <span className="sr-only">: {book.title}</span>
              </ActionLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
