import type {
  BookCard,
  BookCollectionInput,
  BookDetail,
  BookInput,
  BookListQuery,
  BookPick,
  BookPickInput,
  ManagedBook,
  ManagedBookListItem,
  ManagedBookQuery,
  ManagedCollection,
  MyReading,
  Paginated,
  Reading,
  ReadingInput,
  ReadingRoom,
} from '@wta/shared';
import { conflict, invalid, notFound } from '../../lib/errors.ts';
import { uniqueSlug } from '../../lib/slug.ts';
import { toEventCard } from '../events/events.service.ts';
import { toCollectionCard } from './book.mapper.ts';
import type { BooksRepository, ManagedBookRow, ManagedCollectionRow } from './books.repository.ts';

const toManaged = ({ _count, ...book }: ManagedBookRow): ManagedBook => ({
  ...book,
  readerCount: _count.readings,
  noteCount: _count.notes,
});

const toManagedCollection = ({ items, ...list }: ManagedCollectionRow): ManagedCollection => ({
  ...list,
  bookIds: items.map(({ bookId }) => bookId),
});

const toReading = (
  { chapter, finishedAt }: { chapter: number; finishedAt: Date | null },
  chapters: number,
): Reading => ({
  // An editor may have corrected the number of chapters since.
  chapter: Math.min(chapter, chapters),
  finishedAt: finishedAt?.toISOString() ?? null,
});

const toMonth = (day: Date) => day.toISOString().slice(0, 7);
const firstDay = (month: string) => new Date(`${month}-01`);

export function createBooksService(repository: BooksRepository) {
  async function currentPick(): Promise<BookPick | null> {
    const pick = await repository.findPick(new Date());
    return pick && { month: toMonth(pick.month), book: pick.book };
  }

  async function nextSalon(bookId?: string) {
    const event = await repository.findSalon(bookId, new Date());
    return event && toEventCard(event);
  }

  async function checkBooks({ bookIds }: BookCollectionInput) {
    if ((await repository.countBooks(bookIds)) !== bookIds.length) {
      throw invalid('bookIds', 'Some of these books are not published.');
    }
  }

  async function find(bookId: string) {
    const book = await repository.find(bookId);
    if (!book) throw notFound('Book');
    return book;
  }

  return {
    async getRoom(): Promise<ReadingRoom> {
      const [pick, salon, collections] = await Promise.all([
        currentPick(),
        nextSalon(),
        repository.listCollections(),
      ]);
      return { pick, salon, collections: collections.map(toCollectionCard) };
    },

    async list(query: BookListQuery): Promise<Paginated<BookCard>> {
      const [items, total] = await repository.listPublished(query);
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    async getPublished(slug: string, userId: string | undefined): Promise<BookDetail> {
      const book = await repository.findPublished(slug);
      if (!book) throw notFound('Book');
      const { _count, status: _, ...detail } = book;
      const [pick, salon, collections, reading] = await Promise.all([
        currentPick(),
        nextSalon(book.id),
        repository.listCollections(book.id),
        userId ? repository.findReading(userId, book.id) : null,
      ]);
      return {
        ...detail,
        isPick: pick?.book.id === book.id,
        salon,
        collections: collections.map(toCollectionCard),
        noteCount: _count.notes,
        reading: reading && toReading(reading, book.chapters),
      };
    },

    async listReadings(userId: string): Promise<MyReading[]> {
      const readings = await repository.listReadings(userId);
      return readings.map(({ book, ...reading }) => ({
        ...toReading(reading, book.chapters),
        book,
      }));
    },

    async saveReading(userId: string, bookId: string, { chapter }: ReadingInput): Promise<Reading> {
      const book = await repository.findChapters(bookId);
      if (!book) throw notFound('Book');
      if (chapter > book.chapters) {
        throw invalid('chapter', `This book has ${book.chapters} chapters.`);
      }
      const before = await repository.findReading(userId, bookId);
      const finishedAt = chapter === book.chapters ? (before?.finishedAt ?? new Date()) : null;
      const reading = await repository.saveReading(userId, bookId, { chapter, finishedAt });
      return toReading(reading, book.chapters);
    },

    async removeReading(userId: string, bookId: string): Promise<void> {
      await repository.removeReading(userId, bookId);
    },

    async listManaged(query: ManagedBookQuery): Promise<Paginated<ManagedBookListItem>> {
      const [books, total] = await repository.listManaged(query);
      const items = books.map(({ id, title, author, category, status, _count }) => ({
        id,
        title,
        author,
        category,
        status,
        readerCount: _count.readings,
        noteCount: _count.notes,
      }));
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    getManaged: async (bookId: string): Promise<ManagedBook> => toManaged(await find(bookId)),

    async create(input: BookInput): Promise<ManagedBook> {
      const slug = await uniqueSlug(input.title, 'book', repository.slugExists);
      return toManaged(await repository.create(input, slug));
    },

    async update(bookId: string, input: BookInput): Promise<ManagedBook> {
      const book = await find(bookId);
      if (book.status === 'PUBLISHED' && !input.description) {
        throw invalid('description', 'A published book needs a description.');
      }
      return toManaged(await repository.update(bookId, input));
    },

    async setStatus(bookId: string, status: 'PUBLISHED' | 'ARCHIVED'): Promise<ManagedBook> {
      const book = await find(bookId);
      if (status === 'PUBLISHED' && !book.description) {
        throw conflict('Add a description before publishing.');
      }
      if (status === 'ARCHIVED' && book.status === 'DRAFT') {
        throw conflict('Delete the draft instead.');
      }
      return toManaged(await repository.update(bookId, { status }));
    },

    /** Only drafts: a published book may have readers and notes, so it is archived instead. */
    async remove(bookId: string): Promise<void> {
      if (await repository.removeDraft(bookId)) return;
      await find(bookId);
      throw conflict('Only drafts can be deleted.');
    },

    /** From this month on, and the previous one, which shows what came before. */
    async listPicks(): Promise<BookPick[]> {
      const now = new Date();
      const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
      const picks = await repository.listPicks(from);
      return picks.map(({ month, book }) => ({ month: toMonth(month), book }));
    },

    async savePick({ month, bookId }: BookPickInput): Promise<void> {
      if (!(await repository.isPublished(bookId))) {
        throw invalid('bookId', 'Choose a published book.');
      }
      await repository.savePick(firstDay(month), bookId);
    },

    async removePick(month: string): Promise<void> {
      await repository.removePick(firstDay(month));
    },

    async listManagedCollections(query: ManagedBookQuery): Promise<Paginated<ManagedCollection>> {
      const [lists, total] = await repository.listManagedCollections(query);
      const items = lists.map(toManagedCollection);
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    async getManagedCollection(id: string): Promise<ManagedCollection> {
      const list = await repository.findCollection(id);
      if (!list) throw notFound('Reading list');
      return toManagedCollection(list);
    },

    async createCollection(input: BookCollectionInput): Promise<ManagedCollection> {
      await checkBooks(input);
      const slug = await uniqueSlug(input.title, 'list', repository.collectionSlugExists);
      return toManagedCollection(await repository.createCollection(input, slug));
    },

    async updateCollection(id: string, input: BookCollectionInput): Promise<ManagedCollection> {
      if (!(await repository.findCollection(id))) throw notFound('Reading list');
      await checkBooks(input);
      return toManagedCollection(await repository.updateCollection(id, input));
    },

    async removeCollection(id: string): Promise<void> {
      if (!(await repository.removeCollection(id))) throw notFound('Reading list');
    },
  };
}

export type BooksService = ReturnType<typeof createBooksService>;
