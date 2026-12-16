import type { BookCollectionCard } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';

/** The same shape as BookCard, so rows need no mapping. */
export const bookCardSelect = {
  id: true,
  slug: true,
  title: true,
  author: true,
  category: true,
  cover: true,
  summary: true,
  chapters: true,
} satisfies Prisma.BookSelect;

export const collectionSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  _count: { select: { items: { where: { book: { status: 'PUBLISHED' } } } } },
} satisfies Prisma.BookListSelect;
type CollectionRow = Prisma.BookListGetPayload<{ select: typeof collectionSelect }>;

export const toCollectionCard = ({ _count, ...list }: CollectionRow): BookCollectionCard => ({
  ...list,
  bookCount: _count.items,
});
