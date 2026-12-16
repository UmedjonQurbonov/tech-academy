import type { NotificationPage } from '@wta/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createNotificationsRepository } from '../src/modules/notifications/notifications.repository.ts';
import { createTestApp, dayIn, publishCourse, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
const URL = '/api/v1/me/notifications';

const read = async ({ agent }: User) => (await agent.get(URL).expect(200)).body as NotificationPage;
const types = async (user: User) => (await read(user)).items.map(({ type }) => type);

async function createEvent(user: User, startsInHours: number) {
  const startsAt = new Date(Date.now() + startsInHours * 3_600_000);
  return t.db.event.create({
    data: {
      slug: `event-${user.id}`,
      title: 'Portfolio Evening',
      summary: 'A short summary.',
      description: 'About the event.',
      type: 'WORKSHOP',
      status: 'PUBLISHED',
      isOnline: true,
      joinUrl: 'https://example.com/room',
      startsAt,
      endsAt: new Date(startsAt.getTime() + 3_600_000),
      timeZone: 'UTC',
      registrations: { create: { userId: user.id } },
    },
  });
}

describe('notifications', () => {
  it('belong to one person, who can mark one or all of them as read', async () => {
    const [owner, other] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
    const { add } = createNotificationsRepository(t.db);
    const notice = { type: 'WORK_ACCEPTED', link: '/dashboard/courses' } as const;
    for (const subject of ['One', 'Two', 'Three']) await add([owner.id], { ...notice, subject });

    const page = await read(owner);
    expect(page).toMatchObject({ total: 3, unread: 3 });
    expect(page.items[0]).toMatchObject({ ...notice, subject: 'Three', isRead: false });
    expect(await read(other)).toMatchObject({ items: [], unread: 0 });

    const first = `${URL}/${page.items[0]?.id}/read`;
    await other.agent.post(first).expect(204);
    expect((await read(owner)).unread).toBe(3);
    await owner.agent.post(first).expect(204);
    expect((await read(owner)).unread).toBe(2);
    await owner.agent.post(`${URL}/read`).expect(204);
    expect(await read(owner)).toMatchObject({ total: 3, unread: 0 });
    await t.agent().get(URL).expect(401);
  });

  it('do not pile up while the first one is unread', async () => {
    const [author, guest] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
    const input = { topic: 'CAREER', title: 'My first interview', body: 'Any advice?', tags: [] };
    const { body: post } = await author.agent.post('/api/v1/community/posts').send(input);
    const comments = `/api/v1/community/posts/${post.id}/comments`;
    await author.agent.post(comments).send({ body: 'It is on Monday.' }).expect(201);
    expect(await types(author)).toEqual([]);

    await guest.agent.post(comments).send({ body: 'Good luck!' }).expect(201);
    await guest.agent.post(comments).send({ body: 'Sleep well.' }).expect(201);
    expect((await read(author)).items).toEqual([
      expect.objectContaining({
        type: 'POST_COMMENTED',
        subject: 'My first interview',
        link: `/community/posts/${post.id}`,
      }),
    ]);
    expect(await types(guest)).toEqual([]);
  });

  it('tell the author that a moderator hid a text or brought it back', async () => {
    const [author, reader] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
    const moderator = await signInAs(t, 'MODERATOR');
    const input = { topic: 'OPEN_TALK', title: 'Buy my course', body: 'Cheap!', tags: [] };
    const { body: post } = await author.agent.post('/api/v1/community/posts').send(input);
    const report = { kind: 'posts', id: post.id, reason: 'SPAM', details: '' };
    await reader.agent.post('/api/v1/community/reports').send(report).expect(204);
    const { id } = await t.db.report.findFirstOrThrow({ where: { postId: post.id } });

    const url = `/api/v1/admin/reports/${id}`;
    await moderator.agent
      .post(`${url}/decision`)
      .send({ decision: 'HIDDEN', note: '' })
      .expect(204);
    await moderator.agent.post(`${url}/restore`).expect(204);
    const { items } = await read(author);
    expect(items.map(({ type }) => type)).toEqual(['CONTENT_RESTORED', 'CONTENT_HIDDEN']);
    expect(items[0]).toMatchObject({
      subject: 'Buy my course',
      link: `/community/posts/${post.id}`,
    });
    // The person who reported learns nothing, and neither does the author learn about them.
    expect(await types(reader)).toEqual([]);
  });

  it('tell a student about her application and her work', async () => {
    const [teacher, student] = [await signInAs(t, 'TEACHER'), await signInAs(t, 'STUDENT')];
    const course = await publishCourse(t, teacher.id);
    const cohort = await t.db.cohort.create({
      data: {
        courseId: course.id,
        status: 'OPEN',
        startsOn: new Date(dayIn(5)),
        weeks: 4,
        weeklyHours: 5,
        language: 'ENGLISH',
        applications: { create: { userId: student.id, message: 'Please.' } },
      },
      select: { id: true, applications: { select: { id: true } } },
    });
    const application = cohort.applications[0]?.id;
    await teacher.agent
      .post(`/api/v1/admin/cohorts/${cohort.id}/applications/${application}/decision`)
      .send({ status: 'APPROVED' })
      .expect(200);
    await vi.waitFor(async () => expect(await types(student)).toEqual(['COHORT_APPROVED']));

    await student.agent
      .put(`/api/v1/lessons/${course.lessonId}/submission`)
      .send({ text: 'My grid.', link: '' })
      .expect(204);
    const work = await t.db.submission.findFirstOrThrow({ where: { lessonId: course.lessonId } });
    await teacher.agent
      .post(`/api/v1/admin/submissions/${work.id}/review`)
      .send({ status: 'ACCEPTED', feedback: '', submittedAt: work.submittedAt })
      .expect(200);
    expect((await read(student)).items[0]).toMatchObject({
      type: 'WORK_ACCEPTED',
      subject: 'Lesson One',
      link: `/dashboard/courses/${course.id}/lessons/${course.lessonId}`,
    });
  });

  it('remind once of an event that starts within a day', async () => {
    const [soon, later] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'STUDENT')];
    await createEvent(soon, 20);
    await createEvent(later, 48);
    const repository = createNotificationsRepository(t.db);
    await repository.remindOfEvents();
    await repository.remindOfEvents();
    expect(await types(soon)).toEqual(['EVENT_SOON']);
    expect(await types(later)).toEqual([]);
  });

  it('remind again after the start has changed, and tell of changes', async () => {
    const [student, admin] = [await signInAs(t, 'STUDENT'), await signInAs(t, 'ADMIN')];
    const event = await createEvent(student, 20);
    const repository = createNotificationsRepository(t.db);
    await repository.remindOfEvents();
    const at = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
    const { title, summary, description, type, joinUrl, timeZone } = event;
    await admin.agent
      .patch(`/api/v1/admin/events/${event.id}`)
      .send({
        ...{ title, summary, description, type, joinUrl, timeZone },
        ...{ isOnline: true, place: '', capacity: null, bookId: null },
        ...{ startsAt: at(22), endsAt: at(23) },
      })
      .expect(200);
    await vi.waitFor(async () => expect(await types(student)).toContain('EVENT_CHANGED'));
    const { remindedAt } = await t.db.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(remindedAt).toBeNull();
  });

  it('disappear after three months', async () => {
    const user = await signInAs(t, 'STUDENT');
    const notice = {
      type: 'EVENT_SOON',
      subject: 'Old',
      link: '/events',
      userId: user.id,
    } as const;
    await t.db.notification.create({ data: { ...notice, createdAt: new Date(dayIn(-91)) } });
    await t.db.notification.create({ data: { ...notice, createdAt: new Date(dayIn(-80)) } });
    await createNotificationsRepository(t.db).deleteOld();
    expect((await read(user)).total).toBe(1);
  });
});
