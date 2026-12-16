import type { Comment, Paginated, Post, Report } from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const API = '/api/v1/community';
const REPORTS = '/api/v1/admin/reports';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
let counter = 0;
const input = (change: object = {}) => ({
  topic: 'STUDY_HELP',
  title: `Question ${++counter} ${Date.now()}`,
  body: 'How do you plan your week?',
  tags: ['#First Job', 'first-job', ' Python '],
  ...change,
});

const write = async (user: User, change: object = {}) =>
  (await user.agent.post(`${API}/posts`).send(input(change)).expect(201)).body as Post;
const reply = async (user: User, postId: string, body: string) =>
  (await user.agent.post(`${API}/posts/${postId}/comments`).send({ body }).expect(201))
    .body as Comment;
const report = (user: User, kind: string, id: string, status = 204) =>
  user.agent
    .post(`${API}/reports`)
    .send({ kind, id, reason: 'SPAM', details: 'Look at this.' })
    .expect(status);
const queue = async (moderator: User, status = 'OPEN') =>
  (await moderator.agent.get(`${REPORTS}?status=${status}&pageSize=100`).expect(200))
    .body as Paginated<Report>;

async function findReport(moderator: User, authorId: string, status = 'OPEN') {
  const found = (await queue(moderator, status)).items.find((item) => item.author.id === authorId);
  if (!found) throw new Error('No such report.');
  return found;
}

describe('posts', () => {
  it('are for members only', async () => {
    const post = await write(await signInAs(t, 'STUDENT'));
    const guest = t.agent();
    await guest.get(`${API}/topics`).expect(200);
    for (const path of ['/posts', `/posts/${post.id}`, `/posts/${post.id}/comments`]) {
      await guest.get(`${API}${path}`).expect(401);
    }
    await guest.post(`${API}/posts`).send(input()).expect(401);
  });

  it('checks and cleans the input', async () => {
    const user = await signInAs(t, 'STUDENT');
    expect((await write(user)).tags).toEqual(['first-job', 'python']);
    const refuse = async (change: object, field: string) => {
      const { body } = await user.agent.post(`${API}/posts`).send(input(change)).expect(400);
      expect(Object.keys(body.error.fields)).toEqual([field]);
    };
    await refuse({ topic: 'NOPE' }, 'topic');
    await refuse({ title: ' ' }, 'title');
    await refuse({ body: 'https://a.tj '.repeat(4) }, 'body');
    await refuse({ tags: ['a', 'b', 'c', 'd', 'e'] }, 'tags');
    const same = input();
    await user.agent.post(`${API}/posts`).send(same).expect(201);
    await user.agent.post(`${API}/posts`).send(same).expect(409);
  });

  it('can be found by board, tag and words', async () => {
    const user = await signInAs(t, 'STUDENT');
    const word = `word${Date.now()}`;
    const post = await write(user, { topic: 'CAREER', body: `About ${word}.`, tags: [word] });
    const total = async (query: string) =>
      ((await user.agent.get(`${API}/posts?${query}`).expect(200)).body as Paginated<Post>).total;
    expect(await total(`tag=${word}`)).toBe(1);
    expect(await total(`search=${word.toUpperCase()}&topic=CAREER`)).toBe(1);
    expect(await total(`search=${word}&topic=PROJECTS`)).toBe(0);
    expect(post.isMine).toBe(true);
  });

  it('can be changed and deleted only by their author', async () => {
    const [author, other] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'ADMIN')];
    const { id } = await write(author);
    const comment = await reply(author, id, 'One more thing.');
    await other.agent.patch(`${API}/posts/${id}`).send(input()).expect(404);
    await other.agent.delete(`${API}/posts/${id}`).expect(404);
    await other.agent.delete(`${API}/comments/${comment.id}`).expect(404);
    const { body } = await author.agent.patch(`${API}/posts/${id}`).send(input()).expect(200);
    expect((body as Post).editedAt).toBeTruthy();
    await author.agent.delete(`${API}/comments/${comment.id}`).expect(204);
    await author.agent.delete(`${API}/posts/${id}`).expect(204);
    await author.agent.get(`${API}/posts/${id}`).expect(404);
  });

  it('count each like once', async () => {
    const [author, reader] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
    const { id } = await write(author);
    const read = async () =>
      (await reader.agent.get(`${API}/posts/${id}`).expect(200)).body as Post;
    await reader.agent.put(`${API}/posts/${id}/like`).expect(204);
    await reader.agent.put(`${API}/posts/${id}/like`).expect(204);
    expect(await read()).toMatchObject({ likeCount: 1, liked: true });
    await reader.agent.delete(`${API}/posts/${id}/like`).expect(204);
    expect(await read()).toMatchObject({ likeCount: 0, liked: false });
  });

  it('are limited in number per hour', async () => {
    const user = await signInAs(t, 'STUDENT');
    for (let i = 0; i < 20; i++) await write(user);
    await user.agent.post(`${API}/posts`).send(input()).expect(429);
    await write(await signInAs(t, 'STUDENT'));
  });
});

it('opens the page of a member only with her consent', async () => {
  const [member, reader] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
  const { id } = await write(member);
  const authorId = async () =>
    ((await reader.agent.get(`${API}/posts/${id}`).expect(200)).body as Post).author.id;
  expect(await authorId()).toBeNull();
  await reader.agent.get(`${API}/members/${member.id}`).expect(404);
  await reader.agent.get(`${API}/members/${member.id}/posts`).expect(404);
  await member.agent.get(`${API}/members/${member.id}`).expect(200);

  await member.agent
    .patch('/api/v1/me/community-profile')
    .send({ isPublic: true, about: 'I like maps.' })
    .expect(200);
  expect(await authorId()).toBe(member.id);
  const { body } = await reader.agent.get(`${API}/members/${member.id}`).expect(200);
  expect(body).toMatchObject({ about: 'I like maps.' });
  expect(JSON.stringify(body)).not.toContain(member.email);
});

describe('moderation', () => {
  it('is for moderators and administrators', async () => {
    await t.agent().get(REPORTS).expect(401);
    for (const role of ['STUDENT', 'TEACHER'] as const) {
      await (await signInAs(t, role)).agent.get(REPORTS).expect(403);
    }
  });

  it('takes a report to a decision, and hidden content leaves every answer', async () => {
    const [author, reader, second, moderator] = [
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'MODERATOR'),
    ];
    const tag = `t${Date.now()}`;
    const post = await write(author, { tags: [tag] });
    await reply(reader, post.id, 'A comment below it.');
    await report(author, 'posts', post.id, 409);
    await report(reader, 'posts', post.id);
    await report(reader, 'posts', post.id);
    await report(second, 'posts', post.id);

    const open = await findReport(moderator, author.id);
    expect(open).toMatchObject({ openCount: 2, postId: post.id, isHidden: false });
    expect(open.text).toContain(post.title);
    const decide = (status: number) =>
      moderator.agent
        .post(`${REPORTS}/${open.id}/decision`)
        .send({ decision: 'HIDDEN', note: 'Spam.' })
        .expect(status);
    await decide(204);
    await decide(409);
    await expect(findReport(moderator, author.id)).rejects.toThrow();

    for (const user of [author, reader, moderator]) {
      await user.agent.get(`${API}/posts/${post.id}`).expect(404);
      await user.agent.get(`${API}/posts/${post.id}/comments`).expect(404);
      await user.agent.post(`${API}/posts/${post.id}/comments`).send({ body: 'Hi' }).expect(404);
      await user.agent.put(`${API}/posts/${post.id}/like`).expect(404);
      const { body } = await user.agent.get(`${API}/posts?tag=${tag}`).expect(200);
      expect(body.total).toBe(0);
    }
    await author.agent.patch(`${API}/posts/${post.id}`).send(input()).expect(404);
    expect((await author.agent.get('/api/v1/me/posts').expect(200)).body.total).toBe(0);

    await moderator.agent.post(`${REPORTS}/${open.id}/restore`).expect(204);
    await reader.agent.get(`${API}/posts/${post.id}`).expect(200);
    expect(await findReport(moderator, author.id, 'DISMISSED')).toMatchObject({ isHidden: false });
  });

  it('hides a comment without its post', async () => {
    const [author, reader, admin] = [
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'ADMIN'),
    ];
    const post = await write(reader);
    const comment = await reply(author, post.id, 'Something rude.');
    await report(reader, 'comments', comment.id);
    const { id } = await findReport(admin, author.id);
    await admin.agent
      .post(`${REPORTS}/${id}/decision`)
      .send({ decision: 'HIDDEN', note: '' })
      .expect(204);
    const { body } = await reader.agent.get(`${API}/posts/${post.id}/comments`).expect(200);
    expect(body.items).toEqual([]);
    expect((await reader.agent.get(`${API}/posts/${post.id}`)).body.commentCount).toBe(0);
  });

  it('keeps the reported text after the author changes or deletes it', async () => {
    const [author, reader, moderator] = [
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'STUDENT'),
      await signInAs(t, 'MODERATOR'),
    ];
    const post = await write(author, { body: 'The original text.' });
    await report(reader, 'posts', post.id);
    await author.agent.patch(`${API}/posts/${post.id}`).send(input({ body: 'Now polite.' }));
    const changed = await findReport(moderator, author.id);
    expect(changed.text).toContain('The original text.');
    expect(changed.currentText).toContain('Now polite.');
    await author.agent.delete(`${API}/posts/${post.id}`).expect(204);
    const deleted = await findReport(moderator, author.id);
    expect(deleted).toMatchObject({ postId: null, text: changed.text });
    const decide = (decision: string) =>
      moderator.agent.post(`${REPORTS}/${deleted.id}/decision`).send({ decision, note: '' });
    await decide('HIDDEN').expect(409);
    await decide('DISMISSED').expect(204);
  });

  it('does not let moderators decide about their own texts', async () => {
    const [moderator, reader] = [await signInAs(t, 'MODERATOR'), await signInAs(t, 'STUDENT')];
    const post = await write(moderator);
    await report(reader, 'posts', post.id);
    const { id } = await findReport(moderator, moderator.id);
    await moderator.agent
      .post(`${REPORTS}/${id}/decision`)
      .send({ decision: 'DISMISSED', note: '' })
      .expect(403);
  });
});

it('keeps notes on a book apart from the boards', async () => {
  const user = await signInAs(t, 'STUDENT');
  const book = await t.db.book.create({
    data: {
      slug: `notes-${Date.now()}`,
      title: 'Notes',
      author: 'An Author',
      category: 'SCIENCE',
      cover: 'INK',
      summary: 'A short summary.',
      description: 'About the book.',
      chapters: 3,
      status: 'PUBLISHED',
    },
  });
  const url = `${API}/books/${book.id}/notes`;
  await t.agent().get(url).expect(401);
  await user.agent.post(url).send({ body: 'A thought.', chapter: 4 }).expect(400);
  const { body: note } = await user.agent
    .post(url)
    .send({ body: 'A thought.', chapter: 2 })
    .expect(201);
  expect(note).toMatchObject({ topic: null, chapter: 2, book: { slug: book.slug } });
  expect((await user.agent.get(url).expect(200)).body.total).toBe(1);
  const { body: board } = await user.agent.get(`${API}/posts?pageSize=50`).expect(200);
  expect((board as Paginated<Post>).items.every((post) => post.topic !== null)).toBe(true);

  await t.db.book.update({ where: { id: book.id }, data: { status: 'ARCHIVED' } });
  await user.agent.get(`${API}/posts/${note.id}`).expect(404);
});
