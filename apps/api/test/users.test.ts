import type { UserRole } from '@wta/shared';
import { USER_ROLES } from '@wta/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, PASSWORD, signInAs as signIn, uniqueEmail } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

const signInAs = (role: UserRole) => signIn(t, role);

describe('GET /admin/users', () => {
  it('rejects guests with 401', async () => {
    const { body } = await t.agent().get('/api/v1/admin/users').expect(401);
    expect(body.error.code).toBe('UNAUTHENTICATED');
  });

  it.each(USER_ROLES.filter((role) => role !== 'ADMIN'))('rejects %s with 403', async (role) => {
    const { agent } = await signInAs(role);
    const { body } = await agent.get('/api/v1/admin/users').expect(403);
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('pages through users for an admin without exposing hashes', async () => {
    await signInAs('STUDENT');
    const { agent, email } = await signInAs('ADMIN');
    const first = await agent.get('/api/v1/admin/users?pageSize=1').expect(200);
    const second = await agent.get('/api/v1/admin/users?pageSize=1&page=2').expect(200);
    expect(first.body).toMatchObject({ page: 1, pageSize: 1, items: [{ email, role: 'ADMIN' }] });
    expect(first.body.total).toBeGreaterThanOrEqual(2);
    expect(second.body.items[0].email).not.toBe(email);
    expect(first.text).not.toContain('passwordHash');
  });

  it('stops working as soon as the role is taken away', async () => {
    const { agent, email } = await signInAs('ADMIN');
    await agent.get('/api/v1/admin/users').expect(200);
    await t.db.user.update({ where: { email }, data: { role: 'STUDENT' } });
    await agent.get('/api/v1/admin/users').expect(403);
  });

  it('validates paging parameters', async () => {
    const { agent } = await signInAs('ADMIN');
    await agent.get('/api/v1/admin/users?pageSize=100000').expect(400);
  });
});

describe('PATCH /me/profile', () => {
  it('rejects guests', async () => {
    await t.agent().patch('/api/v1/me/profile').send({ displayName: 'X', bio: '' }).expect(401);
  });

  it('updates only the signed-in user and cannot change protected fields', async () => {
    const other = await signInAs('STUDENT');
    const { agent, email } = await signInAs('STUDENT');
    const { body } = await agent
      .patch('/api/v1/me/profile')
      .send({ displayName: 'Зарина', bio: 'Future analyst', role: 'ADMIN', email: 'x@example.com' })
      .expect(200);
    expect(body.user).toMatchObject({
      email,
      role: 'STUDENT',
      displayName: 'Зарина',
      bio: 'Future analyst',
    });
    expect((await other.agent.get('/api/v1/auth/me')).body.user.displayName).toBe('Test User');
  });

  it('reports invalid fields', async () => {
    const { agent } = await signInAs('STUDENT');
    const { body } = await agent
      .patch('/api/v1/me/profile')
      .send({ displayName: '', bio: 'x'.repeat(501) })
      .expect(400);
    expect(Object.keys(body.error.fields).sort()).toEqual(['bio', 'displayName']);
  });
});

describe('PATCH /admin/users/:id', () => {
  const change = (agent: Awaited<ReturnType<typeof signInAs>>['agent'], id: string, body: object) =>
    agent.patch(`/api/v1/admin/users/${id}`).send(body);

  it('lets an administrator change a role, and nobody else', async () => {
    const admin = await signInAs('ADMIN');
    const user = await signInAs('STUDENT');
    const teacher = await signInAs('TEACHER');
    const body = { role: 'TEACHER', status: 'ACTIVE' };
    await change(user.agent, user.id, body).expect(403);
    await change(teacher.agent, user.id, body).expect(403);
    const response = await change(admin.agent, user.id, body).expect(200);
    expect(response.body).toMatchObject({ id: user.id, role: 'TEACHER' });
    await change(admin.agent, 'not-an-id', body).expect(404);
    await change(admin.agent, user.id, { role: 'OWNER', status: 'ACTIVE' }).expect(400);
  });

  it('suspension ends sessions for good', async () => {
    const admin = await signInAs('ADMIN');
    const user = await signInAs('STUDENT');
    await change(admin.agent, user.id, { role: 'STUDENT', status: 'SUSPENDED' }).expect(200);
    await change(admin.agent, user.id, { role: 'STUDENT', status: 'ACTIVE' }).expect(200);
    expect((await user.agent.get('/api/v1/auth/me')).body.user).toBeNull();
  });

  it('never leaves the academy without an administrator', async () => {
    const one = await signInAs('ADMIN');
    const two = await signInAs('ADMIN');
    const body = { role: 'STUDENT', status: 'ACTIVE' };
    await change(one.agent, one.id, body).expect(409);
    const results = await Promise.all([
      change(one.agent, two.id, body),
      change(two.agent, one.id, body),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 403]);
  });

  it('filters by search, role and status', async () => {
    const admin = await signInAs('ADMIN');
    const user = await signInAs('MODERATOR');
    const find = async (query: string) =>
      (await admin.agent.get(`/api/v1/admin/users?search=${user.email}${query}`)).body.total;
    expect(await find('&role=MODERATOR&status=ACTIVE')).toBe(1);
    expect(await find('&role=STUDENT')).toBe(0);
    expect(await find('&status=SUSPENDED')).toBe(0);
  });
});

describe('the language of emails', () => {
  const forgot = (email: string) =>
    t.agent().post('/api/v1/auth/forgot-password').send({ email }).expect(202);

  it('is the one the person registered in, until they choose another', async () => {
    const email = uniqueEmail();
    const agent = t.agent();
    const { body } = await agent
      .post('/api/v1/auth/register')
      .send({ displayName: 'Амина', email, password: PASSWORD, language: 'ru' })
      .expect(201);
    expect(body.user.language).toBe('ru');
    await forgot(email);
    await vi.waitFor(() => expect(t.mails[0]?.subject).toMatch(/^Сброс пароля/));

    await agent.patch('/api/v1/me/language').send({ language: 'de' }).expect(400);
    const changed = await agent.patch('/api/v1/me/language').send({ language: 'tg' }).expect(200);
    expect(changed.body.user.language).toBe('tg');
    await forgot(email);
    await vi.waitFor(() => expect(t.mails[1]?.subject).toMatch(/^Барқарор кардани рамз/));
    expect(t.mails[1]?.text).toContain('/reset-password#token=');
  });

  it('is English if nothing else is known, and only for a signed-in person to change', async () => {
    const { email } = await signInAs('STUDENT');
    await forgot(email);
    await vi.waitFor(() => expect(t.mails[0]?.subject).toMatch(/^Reset your/));
    await t.agent().patch('/api/v1/me/language').send({ language: 'ru' }).expect(401);
  });
});
