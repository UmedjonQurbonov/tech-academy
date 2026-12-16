import type {
  BookCollectionInput,
  BookInput,
  BookListQuery,
  BookStatus,
  ManagedBookQuery,
} from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';
import { eventCardSelect } from '../events/events.repository.ts';
import { bookCardSelect, collectionSelect } from './book.mapper.ts';

const published = { status: 'PUBLISHED' } as const;
const withPublishedBook = { items: { some: { book: published } } };
const pickSelect = {
  month: true,
  book: { select: bookCardSelect },
} satisfies Prisma.BookPickSelect;

const managedSelect = {
  ...bookCardSelect,
  description: true,
  aboutAuthor: true,
  topics: true,
  status: true,
  _count: { select: { readings: true, notes: { where: { hiddenAt: null } } } },
} satisfies Prisma.BookSelect;
export type ManagedBookRow = Prisma.BookGetPayload<{ select: typeof managedSelect }>;

const managedCollectionSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  items: { select: { bookId: true }, orderBy: { position: 'asc' } },
} satisfies Prisma.BookListSelect;
export type ManagedCollectionRow = Prisma.BookListGetPayload<{
  select: typeof managedCollectionSelect;
}>;

const toItems = (bookIds: string[]) => bookIds.map((bookId, position) => ({ bookId, position }));

const matches = (search: string | undefined) => ({
  OR: search
    ? [
        { title: { contains: search, mode: 'insensitive' as const } },
        { author: { contains: search, mode: 'insensitive' as const } },
      ]
    : undefined,
});

export const createBooksRepository = (db: Db) => ({
  async listPublished({ search, category, list, page, pageSize }: BookListQuery) {
    const where: Prisma.BookWhereInput = { ...published, category, ...matches(search) };
    const range = { skip: (page - 1) * pageSize, take: pageSize };
    if (!list) {
      return db.$transaction([
        db.book.findMany({
          where,
          select: bookCardSelect,
          orderBy: [{ title: 'asc' }, { id: 'asc' }],
          ...range,
        }),
        db.book.count({ where }),
      ]);
    }
    // A reading list keeps the order its author gave it.
    const inList: Prisma.BookListItemWhereInput = { list: { slug: list }, book: where };
    const [items, total] = await db.$transaction([
      db.bookListItem.findMany({
        where: inList,
        select: { book: { select: bookCardSelect } },
        orderBy: [{ position: 'asc' }, { bookId: 'asc' }],
        ...range,
      }),
      db.bookListItem.count({ where: inList }),
    ]);
    return [items.map(({ book }) => book), total] as const;
  },

  findPublished: (slug: string) =>
    db.book.findFirst({ where: { slug, ...published }, select: managedSelect }),

  /** The newest pick that is not in the future. */
  findPick: (now: Date) =>
    db.bookPick.findFirst({
      where: { month: { lte: now }, book: published },
      select: pickSelect,
      orderBy: { month: 'desc' },
    }),

  findSalon: (bookId: string | undefined, now: Date) =>
    db.event.findFirst({
      where: {
        status: 'PUBLISHED',
        endsAt: { gt: now },
        book: { ...published, id: bookId },
      },
      select: eventCardSelect,
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    }),

  listCollections: (bookId?: string) =>
    db.bookList.findMany({
      where: bookId ? { items: { some: { bookId } } } : withPublishedBook,
      select: collectionSelect,
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
    }),

  findReading: (userId: string, bookId: string) =>
    db.bookReading.findUnique({
      where: { userId_bookId: { userId, bookId } },
      select: { chapter: true, finishedAt: true },
    }),

  listReadings: (userId: string) =>
    db.bookReading.findMany({
      where: { userId, book: published },
      select: { chapter: true, finishedAt: true, book: { select: bookCardSelect } },
      orderBy: [{ updatedAt: 'desc' }, { bookId: 'asc' }],
    }),

  findChapters: (id: string) =>
    db.book.findFirst({ where: { id, ...published }, select: { chapters: true } }),

  saveReading: (
    userId: string,
    bookId: string,
    reading: { chapter: number; finishedAt: Date | null },
  ) =>
    db.bookReading.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: { userId, bookId, ...reading },
      update: reading,
      select: { chapter: true, finishedAt: true },
    }),

  removeReading: (userId: string, bookId: string) =>
    db.bookReading.deleteMany({ where: { userId, bookId } }),

  listManaged({ search, status, page, pageSize }: ManagedBookQuery) {
    const where: Prisma.BookWhereInput = { status, ...matches(search) };
    return db.$transaction([
      db.book.findMany({
        where,
        select: managedSelect,
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.book.count({ where }),
    ]);
  },

  find: (id: string) => db.book.findUnique({ where: { id }, select: managedSelect }),
  slugExists: async (slug: string) => (await db.book.count({ where: { slug } })) > 0,
  create: (input: BookInput, slug: string) =>
    db.book.create({ data: { ...input, slug }, select: managedSelect }),
  update: (id: string, data: BookInput | { status: BookStatus }) =>
    db.book.update({ where: { id }, data, select: managedSelect }),
  removeDraft: async (id: string) =>
    (await db.book.deleteMany({ where: { id, status: 'DRAFT' } })).count > 0,

  listPicks: (from: Date) =>
    db.bookPick.findMany({
      where: { month: { gte: from } },
      select: pickSelect,
      orderBy: { month: 'asc' },
    }),
  isPublished: async (id: string) => (await db.book.count({ where: { id, ...published } })) > 0,
  savePick: (month: Date, bookId: string) =>
    db.bookPick.upsert({ where: { month }, create: { month, bookId }, update: { bookId } }),
  removePick: (month: Date) => db.bookPick.deleteMany({ where: { month } }),

  listManagedCollections({ search, page, pageSize }: ManagedBookQuery) {
    const where: Prisma.BookListWhereInput = {
      title: search ? { contains: search, mode: 'insensitive' } : undefined,
    };
    return db.$transaction([
      db.bookList.findMany({
        where,
        select: managedCollectionSelect,
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.bookList.count({ where }),
    ]);
  },
  findCollection: (id: string) =>
    db.bookList.findUnique({ where: { id }, select: managedCollectionSelect }),
  collectionSlugExists: async (slug: string) => (await db.bookList.count({ where: { slug } })) > 0,
  countBooks: (ids: string[]) =>
    db.book.count({ where: { id: { in: ids }, status: { not: 'DRAFT' } } }),
  createCollection: ({ bookIds, ...data }: BookCollectionInput, slug: string) =>
    db.bookList.create({
      data: { ...data, slug, items: { create: toItems(bookIds) } },
      select: managedCollectionSelect,
    }),
  updateCollection: (id: string, { bookIds, ...data }: BookCollectionInput) =>
    db.bookList.update({
      where: { id },
      data: { ...data, items: { deleteMany: {}, create: toItems(bookIds) } },
      select: managedCollectionSelect,
    }),
  removeCollection: async (id: string) =>
    (await db.bookList.deleteMany({ where: { id } })).count > 0,
});

export type BooksRepository = ReturnType<typeof createBooksRepository>;
