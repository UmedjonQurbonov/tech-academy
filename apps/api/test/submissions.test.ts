import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, publishCourse, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
const MANAGE = '/api/v1/admin/submissions';

async function setUp() {
  const teacher = await signInAs(t, 'TEACHER');
  const course = await publishCourse(t, teacher.id);
  const student = await signInAs(t, 'STUDENT');
  await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
  const submit = (text: string, link = '') =>
    student.agent.put(`/api/v1/lessons/${course.lessonId}/submission`).send({ text, link });
  const lesson = async () =>
    (await student.agent.get(`/api/v1/courses/${course.id}/lessons/${course.lessonId}`)).body;
  return { teacher, course, student, submit, lesson };
}

const firstOf = async (teacher: User) => {
  const { body } = await teacher.agent.get(MANAGE).expect(200);
  return { item: body.items[0], url: `${MANAGE}/${body.items[0]?.id}`, total: body.total };
};

describe('handing in work', () => {
  it('goes from the student to the teacher and back', async () => {
    const { teacher, course, student, submit, lesson } = await setUp();
    expect(await lesson()).toMatchObject({
      isAssignment: true,
      materials: [{ title: 'Guide', url: 'https://example.com/guide.pdf' }],
      submission: null,
    });
    await submit('').expect(400);
    await submit('My first grid', 'https://example.com/grid').expect(204);

    const { item, url } = await firstOf(teacher);
    expect(item).toMatchObject({ studentName: 'Test User', status: 'SUBMITTED' });
    const review = (status: string, feedback: string, submittedAt: string) =>
      teacher.agent.post(`${url}/review`).send({ status, feedback, submittedAt });
    await review('CHANGES_REQUESTED', '', item.submittedAt).expect(400);
    await review('CHANGES_REQUESTED', 'Add margins.', item.submittedAt).expect(200);
    expect((await lesson()).submission).toMatchObject({
      status: 'CHANGES_REQUESTED',
      feedback: 'Add margins.',
    });
    await vi.waitFor(() => expect(t.mails.some((mail) => mail.to === student.email)).toBe(true));
    expect(t.mails[0]?.text).toContain(`/courses/${course.id}/lessons/${course.lessonId}`);

    await submit('With margins').expect(204);
    // The teacher has not read the new version yet, so the old one cannot be accepted.
    await review('ACCEPTED', '', item.submittedAt).expect(409);
    const changed = (await teacher.agent.get(url).expect(200)).body;
    expect(changed).toMatchObject({ text: 'With margins', link: '', feedback: 'Add margins.' });
    await review('ACCEPTED', 'Well done.', changed.submittedAt).expect(200);

    await submit('One more idea').expect(409);
    expect((await lesson()).submission).toMatchObject({ status: 'ACCEPTED', text: 'With margins' });
    const outline = await student.agent.get(`/api/v1/me/courses/${course.id}`).expect(200);
    expect(outline.body.modules[0].lessons[0]).toMatchObject({
      isAssignment: true,
      submission: 'ACCEPTED',
      // Handing in and completing are separate.
      completed: false,
    });
  });

  it('is only for enrolled students and lessons that ask for it', async () => {
    const { course, submit } = await setUp();
    const url = `/api/v1/lessons/${course.lessonId}/submission`;
    const work = { text: 'Work', link: '' };
    await t.agent().put(url).send(work).expect(401);
    await (await signInAs(t, 'STUDENT')).agent.put(url).send(work).expect(404);
    await t.db.lesson.update({ where: { id: course.lessonId }, data: { isAssignment: false } });
    await submit('Work').expect(404);
  });

  it('is visible to the teacher of the course and administrators only', async () => {
    const { teacher, student, submit, course } = await setUp();
    await submit('Private work').expect(204);
    const { item, url, total } = await firstOf(teacher);
    expect(total).toBe(1);
    const answer = { status: 'ACCEPTED', feedback: '', submittedAt: item.submittedAt };

    const stranger = await signInAs(t, 'TEACHER');
    expect((await stranger.agent.get(MANAGE)).body.total).toBe(0);
    await stranger.agent.get(url).expect(404);
    await stranger.agent.post(`${url}/review`).send(answer).expect(404);
    await student.agent.get(url).expect(403);
    await student.agent.post(`${url}/review`).send(answer).expect(403);
    await (await signInAs(t, 'ADMIN')).agent.get(url).expect(200);

    const classmate = await signInAs(t, 'STUDENT');
    await classmate.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    const { text } = await classmate.agent
      .get(`/api/v1/courses/${course.id}/lessons/${course.lessonId}`)
      .expect(200);
    expect(text).not.toContain('Private work');
  });
});
