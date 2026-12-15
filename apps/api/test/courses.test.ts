import type { CourseInput, LessonInput, ManagedCourse } from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
let input: CourseInput;
let title: string;
beforeEach(async () => {
  t = createTestApp();
  const path = await t.db.careerPath.findFirstOrThrow({ where: { slug: 'data-analytics' } });
  title = `Course ${Math.random().toString(36).slice(2)}`;
  input = {
    title,
    summary: 'A short summary of the course.',
    description: 'About the course.',
    outcomes: ['Know something new'],
    careerPathId: path.id,
    level: 'BEGINNER',
    format: 'READING',
  };
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
const MANAGE = '/api/v1/admin/courses';
const lesson = (name: string, durationMinutes = 10): LessonInput => ({
  title: name,
  content: 'Lesson text',
  videoUrl: '',
  task: '',
  isAssignment: false,
  dueWeek: null,
  materials: [],
  durationMinutes,
});

async function createCourse(teacher: User, lessons = ['One', 'Two', 'Three']) {
  let course = (await teacher.agent.post(MANAGE).send(input).expect(201)).body as ManagedCourse;
  const url = `${MANAGE}/${course.id}`;
  await teacher.agent.post(`${url}/modules`).send({ title: 'Module A' }).expect(201);
  course = (await teacher.agent.post(`${url}/modules`).send({ title: 'Module B' })).body;
  for (const [i, name] of lessons.entries()) {
    const moduleId = course.modules[i < 2 ? 0 : 1]?.id;
    await teacher.agent
      .post(`${url}/modules/${moduleId}/lessons`)
      .send(lesson(`Lesson ${name}`))
      .expect(201);
  }
  course = (await teacher.agent.get(url).expect(200)).body;
  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  return { course, url, lessonIds };
}

async function publishCourse(teacher: User) {
  const created = await createCourse(teacher);
  await teacher.agent.post(`${created.url}/status`).send({ status: 'PUBLISHED' }).expect(200);
  return created;
}

describe('managing courses', () => {
  it('is closed to guests, students and moderators', async () => {
    await t.agent().get(MANAGE).expect(401);
    for (const role of ['STUDENT', 'MODERATOR'] as const) {
      const { agent } = await signInAs(t, role);
      await agent.get(MANAGE).expect(403);
      await agent.post(MANAGE).send(input).expect(403);
    }
  });

  it('hides a course from other teachers in every endpoint, but not from administrators', async () => {
    const owner = await signInAs(t, 'TEACHER');
    const { course, url, lessonIds } = await createCourse(owner);
    const { agent } = await signInAs(t, 'TEACHER');
    const moduleId = course.modules[0]?.id;

    await agent.get(url).expect(404);
    await agent.patch(url).send(input).expect(404);
    await agent.delete(url).expect(404);
    await agent.post(`${url}/status`).send({ status: 'PUBLISHED' }).expect(404);
    await agent.post(`${url}/modules`).send({ title: 'Intruder' }).expect(404);
    await agent
      .put(`${url}/modules/order`)
      .send({ ids: [moduleId] })
      .expect(404);
    await agent.patch(`${url}/modules/${moduleId}`).send({ title: 'Intruder' }).expect(404);
    await agent.delete(`${url}/modules/${moduleId}`).expect(404);
    await agent.post(`${url}/modules/${moduleId}/lessons`).send(lesson('Intruder')).expect(404);
    await agent
      .put(`${url}/modules/${moduleId}/lessons/order`)
      .send({ ids: [lessonIds[0]] })
      .expect(404);
    await agent.get(`${url}/lessons/${lessonIds[0]}`).expect(404);
    await agent.patch(`${url}/lessons/${lessonIds[0]}`).send(lesson('Intruder')).expect(404);
    await agent.delete(`${url}/lessons/${lessonIds[0]}`).expect(404);
    expect((await agent.get(MANAGE)).body.total).toBe(0);

    const admin = await signInAs(t, 'ADMIN');
    expect((await admin.agent.get(url).expect(200)).body).toEqual(course);
  });

  it('cannot reach lessons of another course through an own one', async () => {
    const victim = await createCourse(await signInAs(t, 'TEACHER'));
    const teacher = await signInAs(t, 'TEACHER');
    input.title += ' other';
    const own = await createCourse(teacher);
    await teacher.agent.delete(`${own.url}/lessons/${victim.lessonIds[0]}`).expect(404);
    await teacher.agent
      .post(`${own.url}/modules/${victim.course.modules[0]?.id}/lessons`)
      .send(lesson('Intruder'))
      .expect(404);
    expect(await t.db.lesson.count({ where: { module: { courseId: victim.course.id } } })).toBe(3);
  });

  it('keeps totals and order in step with lessons', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const { course, url, lessonIds } = await createCourse(teacher);
    expect(course).toMatchObject({ lessonCount: 3, durationMinutes: 30, status: 'DRAFT' });

    const [first, second] = lessonIds;
    const reordered = await teacher.agent
      .put(`${url}/modules/${course.modules[0]?.id}/lessons/order`)
      .send({ ids: [second, first] })
      .expect(200);
    expect(reordered.body.modules[0].lessons.map((l: { id: string }) => l.id)).toEqual([
      second,
      first,
    ]);
    await teacher.agent.patch(`${url}/lessons/${first}`).send(lesson('Longer', 45)).expect(200);
    const { body } = await teacher.agent.delete(`${url}/lessons/${second}`).expect(200);
    expect(body).toMatchObject({ lessonCount: 2, durationMinutes: 55 });
  });

  it('publishes only a complete course and keeps it complete', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const draft = (await teacher.agent.post(MANAGE).send({ ...input, outcomes: [] })).body;
    const refused = await teacher.agent
      .post(`${MANAGE}/${draft.id}/status`)
      .send({ status: 'PUBLISHED' })
      .expect(409);
    expect(refused.body.error.message).toMatch(/learning outcome, at least one lesson/);

    input.title += ' full';
    const { course, url } = await publishCourse(teacher);
    await teacher.agent
      .patch(url)
      .send({ ...input, description: '' })
      .expect(409);
    await teacher.agent.delete(`${url}/modules/${course.modules[0]?.id}`).expect(200);
    await teacher.agent.delete(`${url}/modules/${course.modules[1]?.id}`).expect(409);
    // The refused change was rolled back.
    expect((await teacher.agent.get(url)).body.lessonCount).toBe(1);
    await teacher.agent.delete(url).expect(409);
  });

  it('gives courses with the same title different addresses', async () => {
    const { agent } = await signInAs(t, 'TEACHER');
    const one = await agent.post(MANAGE).send(input).expect(201);
    const two = await agent.post(MANAGE).send(input).expect(201);
    expect(one.body.slug).not.toBe(two.body.slug);
    const cyrillic = await agent.post(MANAGE).send({ ...input, title: 'Аналитика' });
    expect(cyrillic.body.slug).toMatch(/^course/);
  });

  it('rejects an unknown career path and a foreign video link', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const unknown = { ...input, careerPathId: '019b0000-0000-7000-8000-000000000000' };
    const { body } = await teacher.agent.post(MANAGE).send(unknown).expect(400);
    expect(body.error.fields).toHaveProperty('careerPathId');
    const { course, url } = await createCourse(teacher, []);
    await teacher.agent
      .post(`${url}/modules/${course.modules[0]?.id}/lessons`)
      .send({ ...lesson('Video'), videoUrl: 'https://evil.example/x' })
      .expect(400);
  });
});

describe('catalogue', () => {
  it('shows published courses only, with working filters', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const { course, url } = await createCourse(teacher);
    const find = async (query = '') =>
      (await t.agent().get(`/api/v1/courses?search=${title}${query}`).expect(200)).body.total;

    expect(await find()).toBe(0);
    await t.agent().get(`/api/v1/courses/${course.slug}`).expect(404);
    await teacher.agent.post(`${url}/status`).send({ status: 'PUBLISHED' }).expect(200);

    expect(await find()).toBe(1);
    expect(await find('&path=data-analytics&level=BEGINNER&format=READING&duration=short')).toBe(1);
    for (const query of [
      '&path=cybersecurity',
      '&level=ADVANCED',
      '&format=VIDEO',
      '&duration=long',
    ]) {
      expect(await find(query)).toBe(0);
    }
    const { body, text } = await t.agent().get(`/api/v1/courses/${course.slug}`).expect(200);
    expect(body).toMatchObject({ title, teacherName: 'Test User', enrolled: false });
    expect(text).not.toContain('Lesson text');
    expect(text).not.toContain(teacher.email);

    await teacher.agent.post(`${url}/status`).send({ status: 'ARCHIVED' }).expect(200);
    expect(await find()).toBe(0);
  });

  it('lists career paths and their courses', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    await publishCourse(teacher);
    const list = await t.agent().get('/api/v1/career-paths').expect(200);
    expect(list.body.length).toBeGreaterThanOrEqual(10);
    const { body } = await t.agent().get('/api/v1/career-paths/data-analytics').expect(200);
    expect(body.courses[0].title).toBe(title);
    await t.agent().get('/api/v1/career-paths/nope').expect(404);
  });
});

describe('learning', () => {
  it('follows a student from enrollment to the end of the course', async () => {
    const { course, lessonIds } = await publishCourse(await signInAs(t, 'TEACHER'));
    const { agent } = await signInAs(t, 'STUDENT');
    const learning = async () => (await agent.get(`/api/v1/me/courses/${course.id}`)).body;
    const [one, two, three] = lessonIds;

    await agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    expect((await agent.get(`/api/v1/courses/${course.slug}`)).body.enrolled).toBe(true);
    expect(await learning()).toMatchObject({ completedLessons: 0, resumeLessonId: one });

    const content = await agent.get(`/api/v1/courses/${course.id}/lessons/${one}`).expect(200);
    expect(content.body.content).toBe('Lesson text');

    await agent.post(`/api/v1/lessons/${one}/complete`).expect(204);
    await agent.post(`/api/v1/lessons/${one}/complete`).expect(204);
    await agent.post(`/api/v1/lessons/${three}/complete`).expect(204);
    expect(await learning()).toMatchObject({ completedLessons: 2, resumeLessonId: two });

    await agent.post(`/api/v1/lessons/${two}/complete`).expect(204);
    const mine = await agent.get('/api/v1/me/courses').expect(200);
    expect(mine.body).toMatchObject([
      { course: { id: course.id }, completedLessons: 3, resumeLessonId: null },
    ]);

    await agent.delete(`/api/v1/lessons/${two}/complete`).expect(204);
    expect(await learning()).toMatchObject({ completedLessons: 2, resumeLessonId: two });
  });

  it('keeps lessons and progress private to enrolled students', async () => {
    const { course, lessonIds } = await publishCourse(await signInAs(t, 'TEACHER'));
    const student = await signInAs(t, 'STUDENT');
    await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await student.agent.post(`/api/v1/lessons/${lessonIds[0]}/complete`).expect(204);

    const lessonUrl = `/api/v1/courses/${course.id}/lessons/${lessonIds[0]}`;
    await t.agent().get(lessonUrl).expect(401);
    const { agent } = await signInAs(t, 'STUDENT');
    await agent.get(lessonUrl).expect(404);
    await agent.post(`/api/v1/lessons/${lessonIds[0]}/complete`).expect(404);
    await agent.get(`/api/v1/me/courses/${course.id}`).expect(404);

    await agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    const { body } = await agent.get(`/api/v1/me/courses/${course.id}`).expect(200);
    expect(body.completedLessons).toBe(0);
  });

  it('an archived course stays open to its students and closed to new ones', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const { course, url, lessonIds } = await publishCourse(teacher);
    const student = await signInAs(t, 'STUDENT');
    await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await teacher.agent.post(`${url}/status`).send({ status: 'ARCHIVED' }).expect(200);

    await student.agent.get(`/api/v1/courses/${course.id}/lessons/${lessonIds[0]}`).expect(200);
    const late = await signInAs(t, 'STUDENT');
    await late.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(404);
  });

  it('recalculates progress when the teacher adds or removes lessons', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const { course, url, lessonIds } = await publishCourse(teacher);
    const { agent } = await signInAs(t, 'STUDENT');
    await agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    for (const id of lessonIds) await agent.post(`/api/v1/lessons/${id}/complete`).expect(204);

    await teacher.agent.delete(`${url}/lessons/${lessonIds[0]}`).expect(200);
    const learning = async () => (await agent.get(`/api/v1/me/courses/${course.id}`)).body;
    expect(await learning()).toMatchObject({ completedLessons: 2, lessonCount: 2 });
    await teacher.agent
      .post(`${url}/modules/${course.modules[1]?.id}/lessons`)
      .send(lesson('Lesson New'))
      .expect(201);
    expect(await learning()).toMatchObject({ completedLessons: 2, lessonCount: 3 });
    expect((await learning()).resumeLessonId).not.toBeNull();
  });
});
