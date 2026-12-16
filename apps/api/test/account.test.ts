import type { Activity } from '@wta/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, dayIn, ORIGIN, PASSWORD, publishCourse, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

const CHANGE = '/api/v1/auth/change-password';
const DELETE = '/api/v1/auth/delete-account';
const NEW_PASSWORD = 'another-long-password';

describe('changing the password', () => {
  it('keeps this device and signs out the others', async () => {
    const user = await signInAs(t, 'STUDENT');
    const phone = t.agent();
    const logIn = (password: string) =>
      phone.post('/api/v1/auth/login').send({ email: user.email, password });
    await logIn(PASSWORD).expect(200);

    const wrong = { currentPassword: 'not-my-password', password: NEW_PASSWORD };
    const { body } = await user.agent.post(CHANGE).send(wrong).expect(400);
    expect(body.error.fields).toHaveProperty('currentPassword');

    const right = { currentPassword: PASSWORD, password: NEW_PASSWORD };
    await user.agent.post(CHANGE).send(right).expect(204);
    await user.agent.get('/api/v1/me/notifications').expect(200);
    await phone.get('/api/v1/me/notifications').expect(401);
    await logIn(PASSWORD).expect(401);
    await logIn(NEW_PASSWORD).expect(200);
    await vi.waitFor(() => expect(t.mails[0]?.subject).toContain('password was changed'));
    await t.agent().post(CHANGE).send(right).expect(401);
  });
});

describe('deleting an account', () => {
  it('takes everything that belonged to the person', async () => {
    const [teacher, student] = [await signInAs(t, 'TEACHER'), await signInAs(t, 'STUDENT')];
    const course = await publishCourse(t, teacher.id);
    await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await student.agent.post(`/api/v1/lessons/${course.lessonId}/complete`).expect(204);
    const post = { topic: 'CAREER', title: 'Hello everyone', body: 'I am new here.', tags: [] };
    await student.agent.post('/api/v1/community/posts').send(post).expect(201);

    await student.agent.post(DELETE).send({ currentPassword: 'wrong-password' }).expect(400);
    await student.agent.post(DELETE).set('Origin', 'https://evil.example').expect(403);
    await student.agent
      .post(DELETE)
      .set('Origin', ORIGIN)
      .send({ currentPassword: PASSWORD })
      .expect(204);

    const userId = student.id;
    const left = await Promise.all([
      t.db.user.count({ where: { id: userId } }),
      t.db.userProfile.count({ where: { userId } }),
      t.db.session.count({ where: { userId } }),
      t.db.enrollment.count({ where: { userId } }),
      t.db.post.count({ where: { authorId: userId } }),
    ]);
    expect(left).toEqual([0, 0, 0, 0, 0]);
    await student.agent.get('/api/v1/me/activity').expect(401);
    await vi.waitFor(() => expect(t.mails.at(-1)?.to).toBe(student.email));
  });

  it('waits until a teacher has handed over the courses', async () => {
    const [teacher, colleague] = [await signInAs(t, 'TEACHER'), await signInAs(t, 'TEACHER')];
    const [admin, student] = [await signInAs(t, 'ADMIN'), await signInAs(t, 'STUDENT')];
    const course = await publishCourse(t, teacher.id);
    await teacher.agent.post(DELETE).send({ currentPassword: PASSWORD }).expect(409);

    const url = `/api/v1/admin/courses/${course.id}/teacher`;
    await teacher.agent.post(url).send({ email: colleague.email }).expect(403);
    await admin.agent.post(url).send({ email: student.email }).expect(400);
    await admin.agent.post(url).send({ email: colleague.email.toUpperCase() }).expect(200);
    await colleague.agent.get(`/api/v1/admin/courses/${course.id}`).expect(200);
    await teacher.agent.get(`/api/v1/admin/courses/${course.id}`).expect(404);
    await teacher.agent.post(DELETE).send({ currentPassword: PASSWORD }).expect(204);
  });

  it('is refused to the only administrator', async () => {
    await t.db.user.updateMany({ where: { role: 'ADMIN' }, data: { role: 'STUDENT' } });
    const admin = await signInAs(t, 'ADMIN');
    await admin.agent.post(DELETE).send({ currentPassword: PASSWORD }).expect(409);
    await signInAs(t, 'ADMIN');
    await admin.agent.post(DELETE).send({ currentPassword: PASSWORD }).expect(204);
  });
});

describe('recent activity', () => {
  it('lists what the student did, the latest first, and counts her days', async () => {
    const [teacher, student] = [await signInAs(t, 'TEACHER'), await signInAs(t, 'STUDENT')];
    const course = await publishCourse(t, teacher.id);
    await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await student.agent.post(`/api/v1/lessons/${course.lessonId}/complete`).expect(204);
    const enrollment = await t.db.enrollment.findFirstOrThrow({ where: { userId: student.id } });
    await t.db.submission.create({
      data: {
        enrollmentId: enrollment.id,
        lessonId: course.lessonId,
        text: 'My grid.',
        submittedAt: new Date(dayIn(-3)),
      },
    });
    const { body } = await student.agent.get('/api/v1/me/activity').expect(200);
    const { studyDays, recent } = body as Activity;
    expect(studyDays).toBe(2);
    expect(recent.map(({ type }) => type)).toEqual(['LESSON_COMPLETED', 'WORK_SUBMITTED']);
    expect(recent[0]).toMatchObject({
      subject: 'Lesson One',
      link: `/dashboard/courses/${course.id}/lessons/${course.lessonId}`,
    });
    const { body: others } = await teacher.agent.get('/api/v1/me/activity').expect(200);
    expect(others).toEqual({ studyDays: 0, recent: [] });
  });
});
