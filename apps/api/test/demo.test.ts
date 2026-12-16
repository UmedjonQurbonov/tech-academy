import { afterAll, expect, it } from 'vitest';
import {
  removeDemo,
  seedDemoCohorts,
  seedDemoCourses,
  seedDemoEvents,
  seedDemoJobs,
} from '../scripts/seed.ts';
import { createTestApp, publishCourse, signInAs } from './helpers.ts';

const t = createTestApp();
afterAll(() => t.db.$disconnect());

const count = async () => {
  const where = { isDemo: true };
  return [
    await t.db.course.count({ where }),
    await t.db.event.count({ where }),
    await t.db.job.count({ where }),
  ];
};

it('removes every sample with what students did, and nothing else', async () => {
  const seed = async () => {
    await seedDemoCourses(t.db);
    await seedDemoCohorts(t.db);
    await seedDemoEvents(t.db);
    await seedDemoJobs(t.db);
  };
  await seed();
  const samples = await count();
  expect(Math.min(...samples)).toBeGreaterThan(0);
  await seed();
  expect(await count()).toEqual(samples);

  const teacher = await signInAs(t, 'TEACHER');
  const real = await publishCourse(t, teacher.id);
  const student = await signInAs(t, 'STUDENT');
  const course = await t.db.course.findUniqueOrThrow({
    where: { slug: 'demo-asking-good-questions-of-data' },
  });
  // By name: other tests leave events of their own, some of them already over.
  const event = await t.db.event.findUniqueOrThrow({ where: { slug: 'demo-study-together' } });
  const job = await t.db.job.findFirstOrThrow({ where: { isDemo: true } });
  await student.agent.post(`/api/v1/courses/${course.id}/enroll`).expect(({ ok }) => {
    expect(ok).toBe(true);
  });
  await student.agent.post(`/api/v1/events/${event.id}/register`).expect(({ ok }) => {
    expect(ok).toBe(true);
  });
  await student.agent.put(`/api/v1/me/bookmarks/jobs/${job.id}`).expect(({ ok }) => {
    expect(ok).toBe(true);
  });

  await removeDemo(t.db);
  expect(await count()).toEqual([0, 0, 0]);
  expect(await t.db.course.count({ where: { id: real.id } })).toBe(1);
  expect(await t.db.user.count({ where: { id: student.id } })).toBe(1);
  expect(await t.db.user.count({ where: { email: 'demo-teacher@academy.invalid' } })).toBe(0);
});
