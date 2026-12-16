import type { MyReading } from '@wta/shared';
import { Link } from 'react-router';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { text } from '../../i18n/index.ts';
import { describeReading } from './reading-text.ts';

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
