import type { BookCard } from '@wta/shared';
import { text } from '../../i18n/index.ts';

const looks = {
  INK: { cover: 'bg-ink text-white', small: 'text-lilac-text' },
  LILAC: { cover: 'bg-lilac text-ink', small: 'text-primary-mid' },
  SAND: { cover: 'border border-line-strong bg-sand text-ink', small: 'text-berry' },
  PLUM: { cover: 'bg-primary-mid text-white', small: 'text-lilac-bright' },
  DUSK: { cover: 'bg-ink-raised text-white', small: 'text-lilac-text' },
  BERRY: { cover: 'bg-berry text-white', small: 'text-lilac-bright' },
};

const sizes = {
  small: { box: 'w-28 p-3', title: 'text-sm leading-5', small: 'text-[0.625rem]' },
  medium: { box: 'w-36 p-4', title: 'text-base leading-6', small: 'text-[0.6875rem]' },
  card: { box: 'w-full p-5', title: 'text-h4', small: 'text-xs' },
  large: { box: 'w-full max-w-sm p-8', title: 'text-h3', small: 'text-xs' },
};

interface BookCoverProps {
  book: Pick<BookCard, 'title' | 'author' | 'category' | 'cover'>;
  size?: keyof typeof sizes;
}

/** Drawn by the site, because real covers are under copyright. The title always stands nearby. */
export function BookCover({ book, size = 'card' }: BookCoverProps) {
  const look = looks[book.cover];
  const fit = sizes[size];
  return (
    <span
      aria-hidden
      className={`flex aspect-2/3 shrink-0 flex-col justify-between overflow-hidden rounded-control ${fit.box} ${look.cover}`}
    >
      <span className={`font-semibold tracking-wide uppercase ${fit.small} ${look.small}`}>
        {text.books.categories[book.category]}
      </span>
      <span className={`font-serif font-semibold wrap-break-word ${fit.title}`}>{book.title}</span>
      <span className={`${fit.small} ${look.small}`}>{book.author}</span>
    </span>
  );
}
