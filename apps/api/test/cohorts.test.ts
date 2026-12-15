import type { CohortInput, ManagedCohort } from '@wta/shared';
import { endOfWeek } from '@wta/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, dayIn, publishCourse, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

type User = Awaited<ReturnType<typeof signInAs>>;
const MANAGE = '/api/v1/admin/cohorts';
const MESSAGE = { message: 'I want to build my first portfolio.' };

const input: CohortInput = {
  startsOn: dayIn(20),
  weeks: 4,
  weeklyHours: 5,
  language: 'ENGLISH',
  schedule: 'Tuesdays at 18:00',
  meetingUrl: 'https://example.com/room',
  capacity: null,
};

async function openCohort(teacher: User, courseId: string, changes: Partial<CohortInput> = {}) {
  const { body } = await teacher.agent
    .post(MANAGE)
    .send({ ...input, ...changes, courseId })
    .expect(201);
  const { id } = body as ManagedCohort;
  await teacher.agent.post(`${MANAGE}/${id}/status`).send({ status: 'OPEN' }).expect(200);
  return { id, url: `${MANAGE}/${id}` };
}

async function setUp(changes: Partial<CohortInput> = {}) {
  const teacher = await signInAs(t, 'TEACHER');
  const course = await publishCourse(t, teacher.id);
  return { teacher, course, cohort: await openCohort(teacher, course.id, changes) };
}

async function apply(cohortId: string) {
  const student = await signInAs(t, 'STUDENT');
  await student.agent.post(`/api/v1/cohorts/${cohortId}/application`).send(MESSAGE).expect(204);
  return student;
}

async function applicationOf(teacher: User, url: string, student: User) {
  const { body } = await teacher.agent.get(`${url}/applications`).expect(200);
  return body.items.find((item: { email: string }) => item.email === student.email);
}

async function decide(teacher: User, url: string, student: User, status: string, code = 200) {
  const { id } = await applicationOf(teacher, url, student);
  return teacher.agent.post(`${url}/applications/${id}/decision`).send({ status }).expect(code);
}

const mailsTo = ({ email }: User) => t.mails.filter((mail) => mail.to === email);

describe('planning a cohort', () => {
  it('is for the teacher of the course and administrators', async () => {
    const { course, cohort } = await setUp();
    await t.agent().get(cohort.url).expect(401);
    await (await signInAs(t, 'STUDENT')).agent.get(cohort.url).expect(403);

    const stranger = await signInAs(t, 'TEACHER');
    const student = await apply(cohort.id);
    const application = await t.db.cohortApplication.findFirstOrThrow({
      where: { userId: student.id },
    });
    const decision = `${cohort.url}/applications/${application.id}/decision`;
    await stranger.agent
      .post(MANAGE)
      .send({ ...input, courseId: course.id })
      .expect(404);
    await stranger.agent.get(cohort.url).expect(404);
    await stranger.agent.patch(cohort.url).send(input).expect(404);
    await stranger.agent.delete(cohort.url).expect(404);
    await stranger.agent.post(`${cohort.url}/status`).send({ status: 'CANCELLED' }).expect(404);
    await stranger.agent.get(`${cohort.url}/applications`).expect(404);
    await stranger.agent.post(decision).send({ status: 'APPROVED' }).expect(404);
    expect((await stranger.agent.get(MANAGE)).body.total).toBe(0);
    expect((await stranger.agent.get(`${MANAGE}/pending`)).body).toEqual({ count: 0 });

    const admin = await signInAs(t, 'ADMIN');
    await admin.agent.get(cohort.url).expect(200);
  });

  it('opens only with a published course and a first day ahead', async () => {
    const { teacher, course, cohort } = await setUp();
    const status = (value: string) =>
      teacher.agent.post(`${cohort.url}/status`).send({ status: value });
    await status('CLOSED').expect(200);
    await t.db.cohort.update({
      where: { id: cohort.id },
      data: { startsOn: new Date(dayIn(-1)) },
    });
    await status('OPEN').expect(409);
    await teacher.agent.patch(cohort.url).send(input).expect(200);
    await t.db.course.update({ where: { id: course.id }, data: { status: 'DRAFT' } });
    await status('OPEN').expect(409);
  });

  it('shows visitors open cohorts without the meeting link', async () => {
    const { teacher, course, cohort } = await setUp({ capacity: 3 });
    const read = () => t.agent().get(`/api/v1/courses/${course.slug}`).expect(200);
    const { body, text } = await read();
    expect(body.cohorts).toEqual([
      {
        id: cohort.id,
        startsOn: input.startsOn,
        endsOn: endOfWeek(input.startsOn, 4),
        weeks: 4,
        weeklyHours: 5,
        language: 'ENGLISH',
        schedule: 'Tuesdays at 18:00',
        seatsLeft: 3,
      },
    ]);
    expect(body.nextCohort).toEqual({ startsOn: input.startsOn, weeks: 4, language: 'ENGLISH' });
    expect(body.application).toBeNull();
    expect(text).not.toContain('example.com/room');

    await teacher.agent.post(`${cohort.url}/status`).send({ status: 'CLOSED' }).expect(200);
    expect((await read()).body).toMatchObject({ cohorts: [], nextCohort: null });
  });

  it('is deleted only while nobody has applied', async () => {
    const { teacher, cohort } = await setUp();
    await apply(cohort.id);
    await teacher.agent.delete(cohort.url).expect(409);
    await t.db.cohortApplication.deleteMany({ where: { cohortId: cohort.id } });
    await teacher.agent.delete(cohort.url).expect(204);
  });
});

describe('applying to a cohort', () => {
  it('needs an account and a few words, and works once', async () => {
    const { course, cohort } = await setUp();
    const url = `/api/v1/cohorts/${cohort.id}/application`;
    await t.agent().post(url).send(MESSAGE).expect(401);
    const { agent } = await signInAs(t, 'STUDENT');
    await agent.post(url).send({ message: 'Hi' }).expect(400);
    await agent.post(url).send(MESSAGE).expect(204);
    await agent.post(url).send(MESSAGE).expect(409);
    const { body } = await agent.get(`/api/v1/courses/${course.slug}`).expect(200);
    expect(body.application).toMatchObject({ id: cohort.id, status: 'PENDING', meetingUrl: '' });
    // Applying alone opens no lessons.
    expect(body.enrolled).toBe(false);
  });

  it('is refused once the cohort has started, is closed or the course is archived', async () => {
    const { teacher, course, cohort } = await setUp();
    const { agent } = await signInAs(t, 'STUDENT');
    const tryIt = () => agent.post(`/api/v1/cohorts/${cohort.id}/application`).send(MESSAGE);
    await teacher.agent.post(`${cohort.url}/status`).send({ status: 'CLOSED' }).expect(200);
    await tryIt().expect(409);
    await teacher.agent.post(`${cohort.url}/status`).send({ status: 'OPEN' }).expect(200);
    await t.db.course.update({ where: { id: course.id }, data: { status: 'ARCHIVED' } });
    await tryIt().expect(409);
    await t.db.course.update({ where: { id: course.id }, data: { status: 'PUBLISHED' } });
    await t.db.cohort.update({ where: { id: cohort.id }, data: { startsOn: new Date(dayIn(-1)) } });
    await tryIt().expect(409);
  });

  it('allows one cohort of a course at a time, until it is refused or withdrawn', async () => {
    const { teacher, course, cohort } = await setUp();
    const second = await openCohort(teacher, course.id, { startsOn: dayIn(60) });
    const student = await apply(cohort.id);
    const other = `/api/v1/cohorts/${second.id}/application`;
    await student.agent.post(other).send(MESSAGE).expect(409);
    await student.agent.delete(`/api/v1/cohorts/${cohort.id}/application`).expect(204);
    await student.agent.post(other).send(MESSAGE).expect(204);

    const refused = await apply(cohort.id);
    await decide(teacher, cohort.url, refused, 'DECLINED');
    await refused.agent.delete(`/api/v1/cohorts/${cohort.id}/application`).expect(404);
    await refused.agent.post(other).send(MESSAGE).expect(204);
  });
});

describe('deciding on applications', () => {
  it('opens the lessons, the meeting link and the due dates to an approved student', async () => {
    const { teacher, course, cohort } = await setUp();
    const student = await apply(cohort.id);
    const lessonUrl = `/api/v1/courses/${course.id}/lessons/${course.lessonId}`;
    await student.agent.get(lessonUrl).expect(404);
    expect((await teacher.agent.get(`${MANAGE}/pending`)).body).toEqual({ count: 1 });

    const { body } = await decide(teacher, cohort.url, student, 'APPROVED');
    expect(body).toMatchObject({ approvedCount: 1, pendingCount: 0 });
    // The same decision again changes nothing and sends nothing.
    await decide(teacher, cohort.url, student, 'APPROVED');
    await vi.waitFor(() => expect(mailsTo(student)).toHaveLength(1));
    expect(mailsTo(student)[0]?.subject).toBe('You have a place: Grids and Type');

    const mine = await student.agent.get('/api/v1/me/cohorts').expect(200);
    expect(mine.body).toMatchObject([
      { status: 'APPROVED', meetingUrl: input.meetingUrl, course: { id: course.id } },
    ]);
    const lesson = await student.agent.get(lessonUrl).expect(200);
    expect(lesson.body.dueOn).toBe(endOfWeek(input.startsOn, 2));

    // Someone who studies alone has no dates.
    const alone = await signInAs(t, 'STUDENT');
    await alone.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    expect((await alone.agent.get(lessonUrl).expect(200)).body.dueOn).toBeNull();
  });

  it('never gives away more seats than there are', async () => {
    const { teacher, cohort } = await setUp({ capacity: 1 });
    const students = [await apply(cohort.id), await apply(cohort.id)];
    const ids = [];
    for (const student of students) {
      ids.push((await applicationOf(teacher, cohort.url, student)).id);
    }
    const answers = await Promise.all(
      ids.map((id) =>
        teacher.agent
          .post(`${cohort.url}/applications/${id}/decision`)
          .send({ status: 'APPROVED' }),
      ),
    );
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 409]);

    const late = await signInAs(t, 'STUDENT');
    await late.agent.post(`/api/v1/cohorts/${cohort.id}/application`).send(MESSAGE).expect(409);
    await teacher.agent
      .patch(cohort.url)
      .send({ ...input, capacity: 2 })
      .expect(200);
    const waiting = answers[0]?.status === 409 ? students[0] : students[1];
    if (waiting) await decide(teacher, cohort.url, waiting, 'APPROVED');
    await teacher.agent
      .patch(cohort.url)
      .send({ ...input, capacity: 1 })
      .expect(409);
  });

  it('writes to the students when the plan changes or the cohort is cancelled', async () => {
    const { teacher, course, cohort } = await setUp();
    const approved = await apply(cohort.id);
    const pending = await apply(cohort.id);
    await decide(teacher, cohort.url, approved, 'APPROVED');
    await vi.waitFor(() => expect(mailsTo(approved)).toHaveLength(1));

    await teacher.agent.patch(cohort.url).send(input).expect(200);
    const room = { ...input, meetingUrl: 'https://example.com/new-room' };
    await teacher.agent.patch(cohort.url).send(room).expect(200);
    await vi.waitFor(() => expect(mailsTo(approved)).toHaveLength(2));
    // The link is for approved students, and mail is not the place for it.
    expect(mailsTo(pending)).toHaveLength(0);
    expect(mailsTo(approved)[1]?.text).not.toContain('new-room');

    await teacher.agent
      .patch(cohort.url)
      .send({ ...room, startsOn: dayIn(30) })
      .expect(200);
    await vi.waitFor(() => expect(mailsTo(pending)).toHaveLength(1));

    await teacher.agent.post(`${cohort.url}/status`).send({ status: 'CANCELLED' }).expect(200);
    await vi.waitFor(() => expect(mailsTo(pending)).toHaveLength(2));
    await vi.waitFor(() => expect(mailsTo(approved)).toHaveLength(4));
    await teacher.agent.post(`${cohort.url}/status`).send({ status: 'OPEN' }).expect(409);
    await teacher.agent.patch(cohort.url).send(input).expect(409);

    const mine = await approved.agent.get('/api/v1/me/cohorts').expect(200);
    expect(mine.body).toMatchObject([{ cancelled: true, meetingUrl: '' }]);
    // The course stays with the student.
    await approved.agent.get(`/api/v1/me/courses/${course.id}`).expect(200);
  });
});

describe('what visitors read about a teacher', () => {
  it('comes from the teacher, and never from the private bio', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const course = await publishCourse(t, teacher.id);
    await teacher.agent
      .patch('/api/v1/me/profile')
      .send({ displayName: 'Zarina', bio: 'A private note' })
      .expect(200);
    const about = { headline: 'Designer', teacherBio: 'I like grids.' };
    await teacher.agent.patch('/api/v1/me/teacher-profile').send(about).expect(200);
    const { body, text } = await t.agent().get(`/api/v1/courses/${course.slug}`).expect(200);
    expect(body).toMatchObject({
      teacherName: 'Zarina',
      teacher: { headline: 'Designer', bio: 'I like grids.' },
    });
    expect(text).not.toContain('A private note');

    const student = await signInAs(t, 'STUDENT');
    await student.agent.patch('/api/v1/me/teacher-profile').send(about).expect(403);
  });
});
