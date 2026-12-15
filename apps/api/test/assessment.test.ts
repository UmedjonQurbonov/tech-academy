import type {
  AssessmentAnswers,
  AssessmentOverview,
  AssessmentQuestion,
  SavedAssessmentResult,
} from '@wta/shared';
import { DIMENSIONS } from '@wta/shared';
import { beforeEach, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const API = '/api/v1/assessment';
let t: ReturnType<typeof createTestApp>;
let questions: AssessmentQuestion[];
let answers: AssessmentAnswers;
beforeEach(async () => {
  t = createTestApp();
  questions = (await t.agent().get(`${API}/questions`).expect(200)).body;
  answers = Object.fromEntries(questions.map((q) => [q.id, q.options[0]?.id ?? '']));
  return () => t.db.$disconnect();
});

type Agent = ReturnType<typeof t.agent>;
const start = async (agent: Agent, given: AssessmentAnswers = {}) =>
  (await agent.post(`${API}/attempts`).send({ answers: given }).expect(200)).body as {
    id: string;
    answers: AssessmentAnswers;
  };

it('shows questions without revealing what each option counts towards', () => {
  expect(questions.length).toBeGreaterThan(10);
  expect(JSON.stringify(questions)).not.toMatch(/points|scale/);
});

it('gives a guest a result without storing anything', async () => {
  const before = await t.db.assessmentAttempt.count();
  const { body } = await t.agent().post(`${API}/preview`).send({ answers }).expect(200);
  expect(body.paths).toHaveLength(3);
  expect(body.paths[0].reasons.length).toBeGreaterThan(0);
  expect(body.dimensions.map((item: { id: string }) => item.id)).toEqual(DIMENSIONS);
  expect(body.interests).toHaveLength(5);
  expect(body.paths[0].steps).toHaveLength(3);
  expect(await t.db.assessmentAttempt.count()).toBe(before);

  await t.agent().post(`${API}/preview`).send({ answers: {} }).expect(409);
  await t.agent().post(`${API}/preview`).send({ answers: 'x' }).expect(400);
  await t.agent().post(`${API}/attempts`).send({}).expect(401);
  await t.agent().get(`${API}/results`).expect(401);
});

it('saves answers on the way, completes once and keeps history', async () => {
  const { agent } = await signInAs(t, 'STUDENT');
  const attempt = await start(agent);
  expect(attempt.answers).toEqual({});
  const url = `${API}/attempts/${attempt.id}`;

  const [first, second] = questions;
  const pick = (question: AssessmentQuestion | undefined, option: number) => ({
    questionId: question?.id,
    optionId: question?.options[option]?.id,
  });
  await agent.post(`${url}/answers`).send(pick(first, 0)).expect(204);
  await agent.post(`${url}/answers`).send(pick(first, 1)).expect(204);
  await agent.post(`${url}/answers`).send({ questionId: first?.id, optionId: 'no' }).expect(404);
  await agent.post(`${url}/complete`).expect(409);

  // Starting again continues the same attempt with the changed answer.
  const resumed = await start(agent, {
    [second?.id ?? '']: second?.options[2]?.id ?? '',
    old: 'x',
  });
  expect(resumed.id).toBe(attempt.id);
  expect(resumed.answers).toEqual({
    [first?.id ?? '']: first?.options[1]?.id,
    [second?.id ?? '']: second?.options[2]?.id,
  });
  let overview = (await agent.get(`${API}/results`).expect(200)).body as AssessmentOverview;
  expect(overview).toEqual({
    questionCount: questions.length,
    answeredCount: 2,
    history: [],
  });
  await agent.get(`${API}/results/${attempt.id}`).expect(404);

  await start(agent, answers);
  await agent.post(`${url}/complete`).expect(204);
  const result = (await agent.get(`${API}/results/${attempt.id}`).expect(200))
    .body as SavedAssessmentResult;
  const preview = await t.agent().post(`${API}/preview`).send({ answers }).expect(200);
  expect(result).toMatchObject(preview.body);

  // The finished attempt no longer changes, and repeating "complete" does no harm.
  await agent.post(`${url}/complete`).expect(204);
  await agent.post(`${url}/answers`).send(pick(first, 0)).expect(409);
  expect((await agent.get(`${API}/results/${attempt.id}`)).body).toEqual(result);

  const again = await start(agent, answers);
  expect(again.id).not.toBe(attempt.id);
  await agent.post(`${API}/attempts/${again.id}/complete`).expect(204);
  overview = (await agent.get(`${API}/results`).expect(200)).body;
  expect(overview.answeredCount).toBe(0);
  expect(overview.history.map((item) => item.id)).toEqual([again.id, attempt.id]);
  expect(overview.history[0]?.paths.map((path) => path.slug)).toEqual(
    result.paths.map((path) => path.slug),
  );
});

it('never opens two unfinished attempts', async () => {
  const { agent } = await signInAs(t, 'STUDENT');
  const attempts = await Promise.all([1, 2, 3, 4].map(() => start(agent, answers)));
  expect(new Set(attempts.map((attempt) => attempt.id)).size).toBe(1);
});

it('keeps results private, even from administrators', async () => {
  const owner = await signInAs(t, 'STUDENT');
  const unfinished = await start(owner.agent, answers);
  for (const role of ['STUDENT', 'ADMIN'] as const) {
    const { agent } = await signInAs(t, role);
    const url = `${API}/attempts/${unfinished.id}`;
    const [question] = questions;
    const answer = { questionId: question?.id, optionId: question?.options[0]?.id };
    await agent.post(`${url}/answers`).send(answer).expect(404);
    await agent.post(`${url}/complete`).expect(404);
  }
  await owner.agent.post(`${API}/attempts/${unfinished.id}/complete`).expect(204);
  const admin = await signInAs(t, 'ADMIN');
  await admin.agent.get(`${API}/results/${unfinished.id}`).expect(404);
  await admin.agent.get(`${API}/results/not-an-id`).expect(404);
});

it('recommends only published courses on the recommended paths', async () => {
  const teacher = await signInAs(t, 'TEACHER');
  const preview = () => t.agent().post(`${API}/preview`).send({ answers }).expect(200);
  const slug = (await preview()).body.paths[0].slug as string;
  const path = await t.db.careerPath.findUniqueOrThrow({ where: { slug } });
  const { id } = await t.db.course.create({
    data: {
      slug: 'assessment-course',
      title: 'Assessment course',
      summary: 'Summary',
      level: 'BEGINNER',
      format: 'READING',
      careerPathId: path.id,
      teacherId: teacher.id,
    },
  });
  const recommended = async () => (await preview()).body.paths[0].course;
  expect(await recommended()).toBeNull();
  await t.db.course.update({
    where: { id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
  expect(await recommended()).toMatchObject({ id });
});

it('shows an example calculated like any other result', async () => {
  const { body } = await t.agent().get(`${API}/example`).expect(200);
  expect(body.dimensions).toHaveLength(5);
  expect(body.paths).toHaveLength(3);
});

it('still opens results of the first version, with paths under their new addresses', async () => {
  const { agent, id: userId } = await signInAs(t, 'STUDENT');
  const { id } = await t.db.assessmentAttempt.create({
    data: {
      userId,
      completedAt: new Date(),
      outcome: {
        strengths: [{ trait: 'organisation', picks: 4, chances: 9 }],
        paths: [{ slug: 'software-development', reasons: [{ trait: 'logic', why: 'Why.' }] }],
      },
    },
  });
  const { body } = await agent.get(`${API}/results/${id}`).expect(200);
  expect(body).toMatchObject({
    dimensions: [],
    strengths: [{ title: 'Organising and planning', picks: 4, chances: 9 }],
    paths: [
      {
        slug: 'frontend-development',
        title: 'Frontend Development',
        reasons: [{ title: 'Logical thinking', text: 'Why.' }],
      },
    ],
  });
  expect(body.paths[0]).not.toHaveProperty('match');
  const overview = (await agent.get(`${API}/results`).expect(200)).body as AssessmentOverview;
  expect(overview.history[0]?.paths).toEqual([
    { slug: 'frontend-development', title: 'Frontend Development' },
  ]);
});
