import type { UserRole } from '@wta/shared';
import { USER_ROLES } from '@wta/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, PASSWORD, uniqueEmail } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  t = createTestApp();
  return () => t.db.$disconnect();
});

async function signInAs(role: UserRole) {
  const email = uniqueEmail();
  const agent = t.agent();
  await agent
    .post('/api/v1/auth/register')
    .send({ displayName: 'Test User', email, password: PASSWORD })
    .expect(201);
  await t.db.user.update({ where: { email }, data: { role } });
  return { agent, email };
}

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
