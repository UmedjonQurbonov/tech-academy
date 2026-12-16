import type { EventDetail, EventInput, ManagedEvent } from '@wta/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const API = '/api/v1/events';
const MANAGE = '/api/v1/admin/events';
const HOUR = 3_600_000;
const fromNow = (hours: number) => new Date(Date.now() + hours * HOUR).toISOString();

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

const input = (change: Partial<EventInput> = {}): EventInput => ({
  title: `Event ${Math.random().toString(36).slice(2)}`,
  summary: 'A short summary of the event.',
  description: 'About the event.',
  type: 'WORKSHOP',
  isOnline: true,
  place: '',
  joinUrl: 'https://example.com/join',
  startsAt: fromNow(48),
  endsAt: fromNow(50),
  timeZone: 'Asia/Dushanbe',
  capacity: null,
  bookId: null,
  ...change,
});

type User = Awaited<ReturnType<typeof signInAs>>;

async function publish(admin: User, change: Partial<EventInput> = {}) {
  const { body } = await admin.agent.post(MANAGE).send(input(change)).expect(201);
  const event = body as ManagedEvent;
  await admin.agent.post(`${MANAGE}/${event.id}/status`).send({ status: 'PUBLISHED' }).expect(200);
  return event;
}

const open = async (user: User, slug: string) =>
  (await user.agent.get(`${API}/${slug}`).expect(200)).body as EventDetail;

describe('managing events', () => {
  it('is for administrators only', async () => {
    await t.agent().get(MANAGE).expect(401);
    for (const role of ['STUDENT', 'TEACHER', 'MODERATOR'] as const) {
      const { agent } = await signInAs(t, role);
      await agent.get(MANAGE).expect(403);
      await agent.post(MANAGE).send(input()).expect(403);
    }
  });

  it('checks the input', async () => {
    const { agent } = await signInAs(t, 'ADMIN');
    const refuse = async (change: Partial<EventInput>, field: string) => {
      const { body } = await agent.post(MANAGE).send(input(change)).expect(400);
      expect(Object.keys(body.error.fields)).toEqual([field]);
    };
    await refuse({ isOnline: false, place: ' ' }, 'place');
    await refuse({ endsAt: fromNow(47) }, 'endsAt');
    await refuse({ endsAt: fromNow(24 * 30) }, 'endsAt');
    await refuse({ timeZone: 'Mars/Olympus' }, 'timeZone');
    await refuse({ joinUrl: 'javascript:alert(1)' }, 'joinUrl');
    await refuse({ capacity: 0 }, 'capacity');
  });

  it('publishes only complete future events and deletes only drafts', async () => {
    const { agent } = await signInAs(t, 'ADMIN');
    const { body } = await agent
      .post(MANAGE)
      .send(input({ description: '' }))
      .expect(201);
    const url = `${MANAGE}/${body.id}`;
    const status = (value: string) => agent.post(`${url}/status`).send({ status: value });
    await t.agent().get(`${API}/${body.slug}`).expect(404);
    await status('PUBLISHED').expect(409);
    await agent
      .patch(url)
      .send(input({ startsAt: fromNow(-2), endsAt: fromNow(1) }))
      .expect(200);
    await status('PUBLISHED').expect(409);
    await agent.patch(url).send(input()).expect(200);
    await status('CANCELLED').expect(409);
    await status('PUBLISHED').expect(200);
    await agent.delete(url).expect(409);
    await agent
      .patch(url)
      .send(input({ description: '' }))
      .expect(409);
    await status('CANCELLED').expect(200);
    await status('PUBLISHED').expect(409);
    await agent.patch(url).send(input()).expect(409);

    const draft = await agent.post(MANAGE).send(input()).expect(201);
    await agent.delete(`${MANAGE}/${draft.body.id}`).expect(204);
    await agent.get(`${MANAGE}/${draft.body.id}`).expect(404);
  });
});

it('filters published events by place, type and period', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const online = await publish(admin, { type: 'WEBINAR' });
  const offline = await publish(admin, {
    isOnline: false,
    place: 'Town hall',
    startsAt: fromNow(24 * 20),
    endsAt: fromNow(24 * 20 + 1),
  });
  const ids = async (query: string) => {
    const { body } = await t.agent().get(`${API}?pageSize=48&${query}`).expect(200);
    return (body.items as { id: string }[]).map((event) => event.id);
  };
  const all = await ids('');
  expect(all.indexOf(online.id)).toBeGreaterThanOrEqual(0);
  expect(all.indexOf(offline.id)).toBeGreaterThan(all.indexOf(online.id));
  expect(await ids('place=online')).not.toContain(offline.id);
  expect(await ids('place=offline')).not.toContain(online.id);
  expect(await ids('type=WEBINAR')).not.toContain(offline.id);
  expect(await ids('when=week')).not.toContain(offline.id);
  expect(await ids('when=month')).toContain(offline.id);
  await t.db.event.update({
    where: { id: online.id },
    data: { startsAt: fromNow(-3), endsAt: fromNow(-1) },
  });
  expect(await ids('')).not.toContain(online.id);
  expect(await ids('when=past')).toContain(online.id);
  await t.agent().get(`${API}?when=never`).expect(400);
});

describe('registration', () => {
  it('reveals the link to join only to people who registered', async () => {
    const event = await publish(await signInAs(t, 'ADMIN'));
    const url = `${API}/${event.id}/register`;
    await t.agent().post(url).expect(401);
    expect((await t.agent().get(`${API}/${event.slug}`)).body).toMatchObject({
      registered: false,
      joinUrl: '',
    });

    const student = await signInAs(t, 'STUDENT');
    expect((await open(student, event.slug)).joinUrl).toBe('');
    await student.agent.post(url).expect(204);
    await student.agent.post(url).expect(204);
    expect(await open(student, event.slug)).toMatchObject({
      registered: true,
      joinUrl: 'https://example.com/join',
    });
    const mine = await student.agent.get('/api/v1/me/events').expect(200);
    expect(mine.body.upcoming.map((item: { id: string }) => item.id)).toEqual([event.id]);
    expect(mine.body.past).toEqual([]);

    await student.agent.delete(url).expect(204);
    expect((await open(student, event.slug)).registered).toBe(false);
  });

  it('never gives away more seats than there are', async () => {
    const event = await publish(await signInAs(t, 'ADMIN'), { capacity: 2 });
    const students = [];
    for (let i = 0; i < 5; i++) students.push(await signInAs(t, 'STUDENT'));
    const responses = await Promise.all(
      students.map(({ agent }) => agent.post(`${API}/${event.id}/register`)),
    );
    expect(responses.map((response) => response.status).sort()).toEqual([204, 204, 409, 409, 409]);
    expect((await t.agent().get(`${API}/${event.slug}`)).body.seatsLeft).toBe(0);
  });

  it('closes when the event starts', async () => {
    const event = await publish(await signInAs(t, 'ADMIN'));
    const { agent } = await signInAs(t, 'STUDENT');
    await t.db.event.update({ where: { id: event.id }, data: { startsAt: fromNow(-1) } });
    await agent.post(`${API}/${event.id}/register`).expect(409);
  });
});

it('tells registered people about a new time and a cancellation, and nobody else', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const event = await publish(admin);
  const [student, other] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
  await student.agent.post(`${API}/${event.id}/register`).expect(204);
  const { id, slug, status, isDemo, registrationCount, ...fields } = event;
  expect([status, isDemo, registrationCount, slug.length > 0]).toEqual(['DRAFT', false, 0, true]);

  // A corrected text is no reason to write to everyone.
  await admin.agent
    .patch(`${MANAGE}/${id}`)
    .send({ ...fields, summary: 'A better summary.' })
    .expect(200);
  const moved = { ...fields, startsAt: '2099-01-15T13:00:00Z', endsAt: '2099-01-15T14:00:00Z' };
  await admin.agent.patch(`${MANAGE}/${id}`).send(moved).expect(200);
  await vi.waitFor(() => expect(t.mails).toHaveLength(1));
  expect(t.mails[0]).toMatchObject({ to: student.email, subject: `Changed: ${event.title}` });
  expect(t.mails[0]?.text).toContain('Thursday, January 15, 2099 at 18:00 GMT+5 (Asia/Dushanbe)');

  await admin.agent.post(`${MANAGE}/${id}/status`).send({ status: 'CANCELLED' }).expect(200);
  await admin.agent.post(`${MANAGE}/${id}/status`).send({ status: 'CANCELLED' }).expect(200);
  await vi.waitFor(() => expect(t.mails).toHaveLength(2));
  expect(t.mails[1]).toMatchObject({ to: student.email, subject: `Cancelled: ${event.title}` });
  expect(await open(student, slug)).toMatchObject({ status: 'CANCELLED', joinUrl: '' });
  await other.agent.post(`${API}/${id}/register`).expect(409);
});
