import type {
  BookCard,
  BookDetail,
  BookInput,
  Bookmarks,
  ManagedBook,
  ManagedCollection,
  MyReading,
  ReadingRoom,
} from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const API = '/api/v1';
const MANAGE = `${API}/admin/books`;
const month = new Date().toISOString().slice(0, 7);

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

const input = (change: Partial<BookInput> = {}): BookInput => ({
  title: `Book ${Math.random().toString(36).slice(2)}`,
  author: 'An Author',
  category: 'SCIENCE',
  cover: 'INK',
  summary: 'A short summary of the book.',
  description: 'About the book.',
  aboutAuthor: '',
  topics: ['What did you notice?'],
  chapters: 5,
  ...change,
});

type User = Awaited<ReturnType<typeof signInAs>>;

async function publish(moderator: User, change: Partial<BookInput> = {}) {
  const { body } = await moderator.agent.post(MANAGE).send(input(change)).expect(201);
  await moderator.agent.post(`${MANAGE}/${body.id}/status`).send({ status: 'PUBLISHED' });
  return body as ManagedBook;
}

describe('managing books', () => {
  it('is for moderators and administrators', async () => {
    for (const path of ['/admin/books', '/admin/book-lists', '/admin/books/picks']) {
      await t.agent().get(`${API}${path}`).expect(401);
      for (const role of ['STUDENT', 'TEACHER'] as const) {
        await (await signInAs(t, role)).agent.get(`${API}${path}`).expect(403);
      }
      await (await signInAs(t, 'MODERATOR')).agent.get(`${API}${path}`).expect(200);
    }
  });

  it('shows a book only while it is published', async () => {
    const { agent } = await signInAs(t, 'MODERATOR');
    const { body: draft } = await agent
      .post(MANAGE)
      .send(input({ description: '' }))
      .expect(201);
    const open = (status: number) => t.agent().get(`${API}/books/${draft.slug}`).expect(status);
    const setStatus = (status: string) =>
      agent.post(`${MANAGE}/${draft.id}/status`).send({ status });
    await open(404);
    await setStatus('PUBLISHED').expect(409);
    await agent.patch(`${MANAGE}/${draft.id}`).send(input()).expect(200);
    await setStatus('PUBLISHED').expect(200);
    await open(200);
    await agent.delete(`${MANAGE}/${draft.id}`).expect(409);
    await setStatus('ARCHIVED').expect(200);
    await open(404);
  });

  it('keeps the order of a reading list and leaves out archived books', async () => {
    const moderator = await signInAs(t, 'MODERATOR');
    const [a, b, c] = [
      await publish(moderator, { title: 'Zebra' }),
      await publish(moderator, { title: 'Apple' }),
      await publish(moderator, { title: 'Mango' }),
    ];
    const list = { title: `List ${Date.now()}`, summary: 'Books to read in order.' };
    const { body } = await moderator.agent
      .post(`${API}/admin/book-lists`)
      .send({ ...list, bookIds: [a.id, b.id, c.id] })
      .expect(201);
    const { slug, id } = body as ManagedCollection;
    const titles = async () => {
      const response = await t.agent().get(`${API}/books?list=${slug}`).expect(200);
      return (response.body.items as BookCard[]).map((book) => book.title);
    };
    expect(await titles()).toEqual(['Zebra', 'Apple', 'Mango']);
    await moderator.agent
      .patch(`${API}/admin/book-lists/${id}`)
      .send({ ...list, bookIds: [c.id, a.id, b.id] })
      .expect(200);
    await moderator.agent.post(`${MANAGE}/${a.id}/status`).send({ status: 'ARCHIVED' });
    expect(await titles()).toEqual(['Mango', 'Apple']);
    await moderator.agent
      .patch(`${API}/admin/book-lists/${id}`)
      .send({ ...list, bookIds: [b.id, b.id] })
      .expect(400);
  });
});

it('shows the Book of the Month and the next meeting about a book', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const [book, next] = [await publish(admin), await publish(admin)];
  const room = async () => (await t.agent().get(`${API}/reading-room`).expect(200)).body;
  await admin.agent.put(`${MANAGE}/picks`).send({ month, bookId: book.id }).expect(204);
  await admin.agent.put(`${MANAGE}/picks`).send({ month: '2999-01', bookId: next.id }).expect(204);
  expect(((await room()) as ReadingRoom).pick).toMatchObject({ month, book: { id: book.id } });

  const startsAt = new Date(Date.now() + 3_600_000);
  const event = await t.db.event.create({
    data: {
      slug: `salon-${Date.now()}`,
      title: 'Salon',
      summary: 'We talk about the book.',
      type: 'MEETUP',
      status: 'PUBLISHED',
      isOnline: true,
      startsAt,
      endsAt: new Date(startsAt.getTime() + 3_600_000),
      timeZone: 'UTC',
      bookId: book.id,
    },
  });
  const detail = async (slug: string) =>
    (await t.agent().get(`${API}/books/${slug}`).expect(200)).body as BookDetail;
  expect(await detail(book.slug)).toMatchObject({ isPick: true, salon: { id: event.id } });
  expect(await detail(next.slug)).toMatchObject({ isPick: false, salon: null });
  await admin.agent.delete(`${MANAGE}/picks/2999-01`).expect(204);
  await admin.agent.delete(`${MANAGE}/picks/${month}`).expect(204);
  expect((await room()).pick?.book.id).not.toBe(book.id);
});

it('keeps the progress of a reader', async () => {
  const book = await publish(await signInAs(t, 'ADMIN'));
  const reader = await signInAs(t, 'STUDENT');
  const url = `${API}/me/reading/${book.id}`;
  await t.agent().put(url).send({ chapter: 1 }).expect(401);
  await reader.agent.put(url).send({ chapter: 6 }).expect(400);
  expect((await reader.agent.put(url).send({ chapter: 2 }).expect(200)).body).toEqual({
    chapter: 2,
    finishedAt: null,
  });
  const { body: finished } = await reader.agent.put(url).send({ chapter: 5 }).expect(200);
  expect(finished.finishedAt).toBeTruthy();
  const { body } = await reader.agent.get(`${API}/me/reading`).expect(200);
  expect(body as MyReading[]).toMatchObject([{ chapter: 5, book: { slug: book.slug } }]);
  await reader.agent.delete(url).expect(204);
  expect((await reader.agent.get(`${API}/me/reading`)).body).toEqual([]);
});

it('saves a book for later', async () => {
  const book = await publish(await signInAs(t, 'ADMIN'));
  const { agent } = await signInAs(t, 'STUDENT');
  await agent.put(`${API}/me/bookmarks/books/${book.id}`).expect(204);
  const { body } = await agent.get(`${API}/me/bookmarks`).expect(200);
  expect(body as Bookmarks).toMatchObject({ books: [{ id: book.id }], jobs: [], courses: [] });
});
