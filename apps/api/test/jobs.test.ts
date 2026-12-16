import type { JobDetail, JobInput, ManagedJob } from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const API = '/api/v1/jobs';
const MANAGE = '/api/v1/admin/jobs';
const BOOKMARKS = '/api/v1/me/bookmarks';
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

let t: ReturnType<typeof createTestApp>;
let careerPathId: string;
beforeEach(async () => {
  t = createTestApp();
  careerPathId = (await t.db.careerPath.findFirstOrThrow({ where: { slug: 'quality-assurance' } }))
    .id;
  return () => t.db.$disconnect();
});

const input = (change: Partial<JobInput> = {}): JobInput => ({
  title: `Job ${Math.random().toString(36).slice(2)}`,
  company: 'Test Employer',
  summary: 'A short summary of the job.',
  description: 'About the job.',
  careerPathId,
  type: 'INTERNSHIP',
  level: 'JUNIOR',
  workplace: 'REMOTE',
  location: 'Dushanbe',
  applyUrl: '',
  closesOn: null,
  ...change,
});
const application = { message: 'I would love to learn testing with you.', link: '' };

type User = Awaited<ReturnType<typeof signInAs>>;

async function publish(admin: User, change: Partial<JobInput> = {}) {
  const { body } = await admin.agent.post(MANAGE).send(input(change)).expect(201);
  const job = body as ManagedJob;
  await admin.agent.post(`${MANAGE}/${job.id}/status`).send({ status: 'PUBLISHED' }).expect(200);
  return job;
}

describe('managing jobs', () => {
  it('is for administrators only', async () => {
    const job = await publish(await signInAs(t, 'ADMIN'));
    for (const role of ['STUDENT', 'TEACHER', 'MODERATOR'] as const) {
      const { agent } = await signInAs(t, role);
      await agent.get(MANAGE).expect(403);
      await agent.post(MANAGE).send(input()).expect(403);
      await agent.get(`${MANAGE}/${job.id}/applications`).expect(403);
    }
  });

  it('checks the input and follows the order of statuses', async () => {
    const { agent } = await signInAs(t, 'ADMIN');
    await agent
      .post(MANAGE)
      .send(input({ applyUrl: 'http://example.com' }))
      .expect(400);
    await agent
      .post(MANAGE)
      .send(input({ closesOn: '31.12.2099' }))
      .expect(400);
    const unknown = { careerPathId: '00000000-0000-4000-8000-000000000000' };
    const { body: refused } = await agent.post(MANAGE).send(input(unknown)).expect(400);
    expect(refused.error.fields).toHaveProperty('careerPathId');

    const { body } = await agent
      .post(MANAGE)
      .send(input({ description: '' }))
      .expect(201);
    const url = `${MANAGE}/${body.id}`;
    const status = (value: string) => agent.post(`${url}/status`).send({ status: value });
    await t.agent().get(`${API}/${body.slug}`).expect(404);
    await status('CLOSED').expect(409);
    await status('PUBLISHED').expect(409);
    await agent
      .patch(url)
      .send(input({ closesOn: day(-1) }))
      .expect(200);
    await status('PUBLISHED').expect(409);
    await agent
      .patch(url)
      .send(input({ closesOn: day(1) }))
      .expect(200);
    await status('PUBLISHED').expect(200);
    await agent.delete(url).expect(409);
    await status('CLOSED').expect(200);
    await status('PUBLISHED').expect(200);
    const draft = await agent.post(MANAGE).send(input()).expect(201);
    await agent.delete(`${MANAGE}/${draft.body.id}`).expect(204);
  });
});

it('lists open jobs and filters them', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const job = await publish(admin, { title: 'Tester of rare teapots', closesOn: day(0) });
  const ids = async (query: string) => {
    const { body } = await t.agent().get(`${API}?pageSize=50&${query}`).expect(200);
    return (body.items as { id: string }[]).map((item) => item.id);
  };
  const matching =
    'search=TEAPOTS&path=quality-assurance&type=INTERNSHIP&level=JUNIOR&workplace=REMOTE&location=dush';
  expect(await ids(matching)).toEqual([job.id]);
  for (const query of [
    'search=coffee',
    'path=data-analytics',
    'type=FULL_TIME',
    'level=SENIOR',
    'workplace=ON_SITE',
    'location=Khujand',
  ]) {
    expect(await ids(query), query).not.toContain(job.id);
  }
  await t.db.job.update({ where: { id: job.id }, data: { closesOn: new Date(day(-1)) } });
  expect(await ids(matching)).toEqual([]);
  expect((await t.agent().get(`${API}/${job.slug}`).expect(200)).body.isOpen).toBe(false);
});

it('accepts one application per person and shows it only to them and administrators', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const job = await publish(admin);
  const student = await signInAs(t, 'STUDENT');
  const url = `${API}/${job.id}/application`;
  await t.agent().post(url).send(application).expect(401);
  await student.agent.post(url).send({ message: 'Hi', link: '' }).expect(400);
  await student.agent
    .post(url)
    .send({ ...application, link: 'javascript:1' })
    .expect(400);
  const twice = await Promise.all([1, 2].map(() => student.agent.post(url).send(application)));
  expect(twice.map((response) => response.status).sort()).toEqual([204, 409]);

  const opened = (await student.agent.get(`${API}/${job.slug}`)).body as JobDetail;
  expect(opened.appliedAt).not.toBeNull();
  const mine = await student.agent.get('/api/v1/me/applications').expect(200);
  expect(mine.body).toMatchObject([{ ...application, job: { id: job.id } }]);
  const other = await signInAs(t, 'STUDENT');
  expect((await other.agent.get(`${API}/${job.slug}`)).body.appliedAt).toBeNull();
  expect((await other.agent.get('/api/v1/me/applications')).body).toEqual([]);

  const received = await admin.agent.get(`${MANAGE}/${job.id}/applications`).expect(200);
  expect(received.body.items).toMatchObject([{ ...application, email: student.email }]);

  await student.agent.delete(url).expect(204);
  await student.agent.delete(url).expect(404);
  expect((await admin.agent.get(`${MANAGE}/${job.id}/applications`)).body.total).toBe(0);

  await admin.agent.post(`${MANAGE}/${job.id}/status`).send({ status: 'CLOSED' }).expect(200);
  await student.agent.post(url).send(application).expect(409);
});

it('does not take applications for jobs with an external page', async () => {
  const job = await publish(await signInAs(t, 'ADMIN'), { applyUrl: 'https://example.com/apply' });
  const { agent } = await signInAs(t, 'STUDENT');
  await agent.post(`${API}/${job.id}/application`).send(application).expect(409);
});

it('keeps bookmarks per person', async () => {
  const admin = await signInAs(t, 'ADMIN');
  const job = await publish(admin);
  const draft = await admin.agent.post(MANAGE).send(input()).expect(201);
  const course = await t.db.course.create({
    data: {
      slug: `bookmark-${Date.now()}`,
      title: 'Bookmark course',
      summary: 'Summary',
      level: 'BEGINNER',
      format: 'READING',
      status: 'PUBLISHED',
      careerPathId,
      teacherId: admin.id,
    },
  });
  await t.agent().get(BOOKMARKS).expect(401);
  const { agent } = await signInAs(t, 'STUDENT');
  await agent.put(`${BOOKMARKS}/jobs/${job.id}`).expect(204);
  await agent.put(`${BOOKMARKS}/jobs/${job.id}`).expect(204);
  await agent.put(`${BOOKMARKS}/courses/${course.id}`).expect(204);
  await agent.put(`${BOOKMARKS}/jobs/${draft.body.id}`).expect(404);
  await agent.put(`${BOOKMARKS}/courses/${job.id}`).expect(404);
  await agent.put(`${BOOKMARKS}/users/${admin.id}`).expect(404);
  expect((await agent.get(BOOKMARKS).expect(200)).body).toMatchObject({
    courses: [{ id: course.id }],
    jobs: [{ id: job.id, isOpen: true }],
  });
  expect((await admin.agent.get(BOOKMARKS)).body).toEqual({ courses: [], jobs: [], books: [] });
  await agent.delete(`${BOOKMARKS}/jobs/${job.id}`).expect(204);
  await t.db.course.update({ where: { id: course.id }, data: { status: 'ARCHIVED' } });
  expect((await agent.get(BOOKMARKS)).body).toEqual({ courses: [], jobs: [], books: [] });
});
