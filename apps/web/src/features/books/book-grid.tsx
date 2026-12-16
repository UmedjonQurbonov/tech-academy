import type { BookCard } from '@wta/shared';
import { Link } from 'react-router';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { BookCover } from './book-cover.tsx';

export function BookGrid({ books }: { books: BookCard[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-10 min-[26rem]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {books.map((book) => (
        <li key={book.id} className="group relative flex flex-col">
          <BookCover book={book} />
          <h3 className="mt-5 font-sans text-h5 group-hover:text-primary">
            {/* The link covers the whole card. */}
            <Link to={`/reading-room/${book.slug}`} className="after:absolute after:inset-0">
              {book.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm font-medium text-muted">
            {book.author} • {text.books.categories[book.category]}
          </p>
          <p className="mt-2 mb-4 text-sm text-muted">{book.summary}</p>
          <p
            aria-hidden
            className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            {text.books.library.read}
            <Icon name="arrow_forward" className="size-4" />
          </p>
        </li>
      ))}
    </ul>
  );
}
