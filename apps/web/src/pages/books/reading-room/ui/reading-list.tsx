import type { MyReading } from '@wta/shared';
import { Link } from 'react-router';
import { describeReading } from '@/entities/book';
import { text } from '@/shared/i18n';
import { ProgressBar } from '@/shared/ui';

/** Books with the reader's progress. */
export const ReadingList = ({ items }: { items: MyReading[] }) => (
  <ul className="space-y-5">
    {items.map(({ book, ...reading }) => (
      <li key={book.id}>
        <p className="mb-2 font-semibold">
          <Link
            to={`/reading-room/${book.slug}`}
            className="underline-offset-4 hover:text-primary hover:underline"
          >
            {book.title}
          </Link>
        </p>
        <ProgressBar
          done={reading.chapter}
          total={book.chapters}
          label={`${text.books.book.progressLabel}: ${book.title}`}
          text={describeReading(reading, book.chapters)}
        />
      </li>
    ))}
  </ul>
);
