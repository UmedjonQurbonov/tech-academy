import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { MentorEvent, MentorOverview } from '@wta/shared';
import { pino } from 'pino';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Answer, Question } from '../src/modules/mentor/mentor.model.ts';
import { createClaudeModel } from '../src/modules/mentor/mentor.model.ts';
import { createMentorRepository } from '../src/modules/mentor/mentor.repository.ts';
import { makeTitle, recall } from '../src/modules/mentor/mentor.service.ts';
import { createTestApp, PASSWORD, publishCourse, signInAs } from './helpers.ts';

const complete = (text: string): Answer => ({
  outcome: 'COMPLETE',
  text,
  inputTokens: 100,
  outputTokens: 20,
});

let asked: Question[] = [];
let reply: (question: Question) => Promise<Answer>;
const t = createTestApp({ AIRA_DAILY_MESSAGES: '3' }, undefined, (question) => {
  asked.push(question);
  return reply(question);
});
const settings = { keepDays: 30, shareProfile: false };

beforeEach(() => {
  asked = [];
  reply = (question) => {
    question.onText('Hello ');
    question.onText('there.');
    return Promise.resolve(complete('Hello there.'));
  };
});
afterAll(() => t.db.$disconnect());

const events = (text: string) =>
  text
    .split('\n\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line.replace('data: ', '')) as MentorEvent);

type Agent = Awaited<ReturnType<typeof signInAs>>['agent'];
const overview = async (agent: Agent) =>
  (await agent.get('/api/v1/mentor').expect(200)).body as MentorOverview;

async function start(agent: Agent, content = 'Where do I start?') {
  const { text } = await agent.post('/api/v1/mentor/conversations').send({ content }).expect(200);
  const [first] = events(text);
  return { id: first?.type === 'start' ? first.conversation.id : '', events: events(text) };
}

async function student(changes: Partial<typeof settings> = {}) {
  const user = await signInAs(t, 'STUDENT');
  await user.agent
    .put('/api/v1/mentor/settings')
    .send({ ...settings, ...changes })
    .expect(204);
  return user;
}

describe('consent', () => {
  it('is needed before the first question, and an account before that', async () => {
    await t.agent().get('/api/v1/mentor').expect(401);
    const { agent } = await signInAs(t, 'STUDENT');
    expect(await overview(agent)).toMatchObject({ available: true, settings: null });
    await agent.post('/api/v1/mentor/conversations').send({ content: 'Hi' }).expect(403);
    expect(asked).toHaveLength(0);
  });

  it('can be withdrawn, which deletes every conversation', async () => {
    const { agent, id } = await student();
    await start(agent);
    await agent.delete('/api/v1/mentor/settings').expect(204);
    expect(await overview(agent)).toMatchObject({ settings: null, conversations: [] });
    expect(await t.db.mentorConversation.count({ where: { userId: id } })).toBe(0);
  });
});

describe('a conversation', () => {
  it('streams the answer, stores both messages and remembers them', async () => {
    const { agent } = await student();
    const first = await start(agent);
    expect(first.events.map((event) => event.type)).toEqual(['start', 'text', 'text', 'done']);

    await agent
      .post(`/api/v1/mentor/conversations/${first.id}/messages`)
      .send({ content: 'And then?' })
      .expect(200);
    expect(asked[1]?.messages).toEqual([
      { role: 'user', content: 'Where do I start?' },
      { role: 'assistant', content: 'Hello there.' },
      { role: 'user', content: 'And then?' },
    ]);
    const { body } = await agent.get(`/api/v1/mentor/conversations/${first.id}`).expect(200);
    expect(body).toMatchObject({ title: 'Where do I start?' });
    expect(body.messages).toHaveLength(4);
    expect(await overview(agent)).toMatchObject({
      remaining: 1,
      conversations: [{ id: first.id }],
    });
  });

  it('belongs to its owner, even for an administrator', async () => {
    const { agent } = await student();
    const { id } = await start(agent);
    const admin = await signInAs(t, 'ADMIN');
    await admin.agent.put('/api/v1/mentor/settings').send(settings).expect(204);
    await admin.agent.get(`/api/v1/mentor/conversations/${id}`).expect(404);
    await admin.agent
      .post(`/api/v1/mentor/conversations/${id}/messages`)
      .send({ content: 'Hi' })
      .expect(404);
    await admin.agent.delete(`/api/v1/mentor/conversations/${id}`).expect(404);
    await agent.delete(`/api/v1/mentor/conversations/${id}`).expect(204);
    await agent.get(`/api/v1/mentor/conversations/${id}`).expect(404);
  });

  it('is gone when its time is over', async () => {
    const { agent, id: userId } = await student({ keepDays: 1 });
    const { id } = await start(agent);
    const lastMessageAt = new Date(Date.now() - 25 * 3_600_000);
    await t.db.mentorConversation.update({ where: { id }, data: { lastMessageAt } });
    await agent.get(`/api/v1/mentor/conversations/${id}`).expect(404);
    expect((await overview(agent)).conversations).toEqual([]);
    await createMentorRepository(t.db).deleteExpired();
    expect(await t.db.mentorConversation.count({ where: { userId } })).toBe(0);
  });

  it('keeps what was written before the student stopped it, even through another API', async () => {
    const { agent, email } = await student();
    const other = createTestApp();
    const phone = other.agent();
    await phone.post('/api/v1/auth/login').send({ email, password: PASSWORD }).expect(200);
    reply = async ({ signal, onText }) => {
      onText('Half');
      await phone.post('/api/v1/mentor/stop').expect(204);
      await vi.waitFor(() => expect(signal.aborted).toBe(true), 5000);
      return { ...complete('Half'), outcome: signal.aborted ? 'STOPPED' : 'COMPLETE' };
    };
    const { events: received } = await start(agent);
    expect(received.at(-1)).toMatchObject({ answer: { content: 'Half', status: 'STOPPED' } });
    await other.db.$disconnect();
  });

  it('answers one question at a time', async () => {
    const { agent } = await student();
    let second = 0;
    reply = async () => {
      const response = await agent.post('/api/v1/mentor/conversations').send({ content: 'Two' });
      second = response.status;
      return complete('One');
    };
    await start(agent);
    expect(second).toBe(409);
  });

  it('is possible again after the API died in the middle of an answer', async () => {
    const { agent, id: userId } = await student();
    const lost = { userId, id: randomUUID() };
    await t.db.mentorAnswer.create({ data: lost });
    await agent.post('/api/v1/mentor/conversations').send({ content: 'Hi' }).expect(409);
    const startedAt = new Date(Date.now() - 6 * 60_000);
    await t.db.mentorAnswer.update({ where: { userId }, data: { startedAt } });
    expect((await start(agent)).events.at(-1)?.type).toBe('done');
    expect(await t.db.mentorAnswer.count({ where: { userId } })).toBe(0);
  });
});

describe('a failure', () => {
  it('leaves no trace and does not use up the day', async () => {
    const { agent } = await student();
    reply = () => Promise.resolve({ ...complete(''), outcome: 'INTERRUPTED' });
    const { events: received } = await start(agent);
    expect(received.at(-1)?.type).toBe('error');
    expect(await overview(agent)).toMatchObject({ remaining: 3, conversations: [] });
  });

  it('keeps the earlier messages when a later question is refused', async () => {
    const { agent } = await student();
    const { id } = await start(agent);
    reply = () => Promise.resolve({ ...complete('Some'), outcome: 'REFUSED' });
    await agent.post(`/api/v1/mentor/conversations/${id}/messages`).send({ content: 'Bad' });
    const { body } = await agent.get(`/api/v1/mentor/conversations/${id}`).expect(200);
    expect(body.messages).toHaveLength(2);
    expect((await overview(agent)).remaining).toBe(1);
  });

  it('is reported plainly when no API key is configured', async () => {
    const off = createTestApp();
    const { agent } = await signInAs(off, 'STUDENT');
    await agent.put('/api/v1/mentor/settings').send(settings).expect(204);
    expect((await agent.get('/api/v1/mentor')).body).toMatchObject({ available: false });
    const { body } = await agent
      .post('/api/v1/mentor/conversations')
      .send({ content: 'Hi' })
      .expect(503);
    expect(body.error.code).toBe('UNAVAILABLE');
    await off.db.$disconnect();
  });
});

describe('limits', () => {
  it('stops after the questions of the day, and deleting gives none back', async () => {
    const { agent } = await student();
    const { id } = await start(agent);
    await start(agent);
    await start(agent);
    await agent.delete(`/api/v1/mentor/conversations/${id}`).expect(204);
    const { body } = await agent
      .post('/api/v1/mentor/conversations')
      .send({ content: 'More' })
      .expect(429);
    expect(body.error.message).toContain('3 questions');
    expect(asked).toHaveLength(3);
  });

  it('stops for everybody when the academy has used up its day', async () => {
    const small = createTestApp({ AIRA_DAILY_TOTAL: '1' }, undefined, () =>
      Promise.resolve(complete('Yes')),
    );
    const { agent, id } = await signInAs(small, 'STUDENT');
    await agent.put('/api/v1/mentor/settings').send(settings).expect(204);
    const day = new Date(new Date().toISOString().slice(0, 10));
    await small.db.mentorUsage.create({ data: { userId: id, day, questions: 1 } });
    await agent.post('/api/v1/mentor/conversations').send({ content: 'Hi' }).expect(429);
    await small.db.$disconnect();
  });

  it('refuses an empty or a very long question', async () => {
    const { agent } = await student();
    for (const content of ['  ', 'x'.repeat(4001)]) {
      await agent.post('/api/v1/mentor/conversations').send({ content }).expect(400);
    }
  });
});

describe('what Aira is told', () => {
  it('has the courses of the student only with permission, and never her name or email', async () => {
    const teacher = await signInAs(t, 'TEACHER');
    const course = await publishCourse(t, teacher.id);
    const { agent, email } = await student();
    await agent.post(`/api/v1/courses/${course.id}/enroll`).expect(204);
    await start(agent);
    await agent
      .put('/api/v1/mentor/settings')
      .send({ ...settings, shareProfile: true })
      .expect(204);
    await start(agent);
    expect(asked[0]?.profile).not.toContain('Grids and Type');
    expect(asked[1]?.profile).toContain('Enrolled in "Grids and Type": 0 of 1 lessons completed.');
    for (const { instructions, profile } of asked) {
      expect(instructions).toContain(`(/courses/${course.slug})`);
      expect(instructions + profile).not.toContain(email);
      expect(instructions + profile).not.toContain('Test User');
    }
    expect(asked[0]?.instructions).toBe(asked[1]?.instructions);
  });

  it('starts with a question after a long conversation', () => {
    const messages = Array.from({ length: 41 }, (_, index) => ({
      id: String(index),
      role: index % 2 === 0 ? ('STUDENT' as const) : ('AIRA' as const),
      content: String(index),
      status: 'COMPLETE' as const,
      createdAt: '',
    }));
    const recalled = recall(messages);
    expect(recalled[0]).toEqual({ role: 'user', content: '22' });
    expect(recalled.at(-1)).toEqual({ role: 'user', content: '40' });
  });

  it('gives a conversation a short title', () => {
    expect(makeTitle('Short\nmore')).toBe('Short');
    expect(makeTitle('word '.repeat(30)).length).toBeLessThanOrEqual(61);
  });
});

describe('the Claude client', () => {
  let server: Server;
  let body: Record<string, unknown> = {};

  async function ask(send: string[] | number) {
    server = createServer((req, res) => {
      let raw = '';
      req.on('data', (part: Buffer) => (raw += part.toString()));
      req.on('end', () => {
        body = JSON.parse(raw) as Record<string, unknown>;
        if (typeof send === 'number') {
          res.writeHead(send, { 'Content-Type': 'application/json' });
          res.end('{"type":"error","error":{"type":"authentication_error","message":"no"}}');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        for (const data of send) {
          const { type } = JSON.parse(data) as { type: string };
          res.write(`event: ${type}\ndata: ${data}\n\n`);
        }
        res.end();
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${port}`;
    const parts: string[] = [];
    const model = createClaudeModel('test-key', pino({ level: 'silent' }));
    const answer = await model({
      instructions: 'Be kind.',
      profile: 'Nothing.',
      messages: [{ role: 'user', content: 'Hi' }],
      signal: new AbortController().signal,
      onText: (part) => parts.push(part),
    });
    delete process.env.ANTHROPIC_BASE_URL;
    server.close();
    return { answer, parts };
  }

  const stream = (stopReason: string) => [
    '{"type":"message_start","message":{"id":"m","type":"message","role":"assistant","model":"x","content":[],"stop_reason":null,"stop_sequence":null,"usage":{"input_tokens":7,"cache_read_input_tokens":3,"output_tokens":1}}}',
    '{"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}',
    '{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Hel"}}',
    '{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"lo"}}',
    '{"type":"content_block_stop","index":0}',
    `{"type":"message_delta","delta":{"stop_reason":"${stopReason}","stop_sequence":null},"usage":{"output_tokens":5}}`,
    '{"type":"message_stop"}',
  ];

  it('reads a stream and counts tokens', async () => {
    const { answer, parts } = await ask(stream('end_turn'));
    expect(parts).toEqual(['Hel', 'lo']);
    expect(answer).toEqual({
      outcome: 'COMPLETE',
      text: 'Hello',
      inputTokens: 10,
      outputTokens: 5,
    });
    expect(body).toMatchObject({ model: 'claude-opus-5-5', fallbacks: 'default', stream: true });
    expect(body).not.toHaveProperty('temperature');
  });

  it('tells a refusal, a cut and a failure apart', async () => {
    expect((await ask(stream('refusal'))).answer.outcome).toBe('REFUSED');
    expect((await ask(stream('max_tokens'))).answer.outcome).toBe('INTERRUPTED');
    expect((await ask(401)).answer).toMatchObject({ outcome: 'INTERRUPTED', text: '' });
  });
});
