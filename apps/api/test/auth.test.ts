import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestApp, PASSWORD, uniqueEmail } from './helpers.ts';

// A new app per test gives each one fresh rate-limit counters.
let t: ReturnType<typeof createTestApp>;
let email = '';
beforeEach(() => {
  t = createTestApp();
  email = uniqueEmail();
  return () => t.db.$disconnect();
});

const post = (path: string, body: object) => t.agent().post(`/api/v1/auth/${path}`).send(body);

const register = async () => {
  const agent = t.agent();
  await agent
    .post('/api/v1/auth/register')
    .send({ displayName: 'Amina', email, password: PASSWORD })
    .expect(201);
  return agent;
};

describe('registration', () => {
  it('creates a student, signs them in and never returns the password hash', async () => {
    const agent = await register();
    const { body, text } = await agent.get('/api/v1/auth/me').expect(200);
    expect(body.user).toMatchObject({ email, role: 'STUDENT', displayName: 'Amina' });
    expect(text).not.toMatch(/password|argon2/i);
  });

  it('stores only hashes of the password and session token', async () => {
    const response = await post('register', { displayName: 'Amina', email, password: PASSWORD });
    const token = /wta_session=([^;]+)/.exec(response.get('Set-Cookie')?.[0] ?? '')?.[1];
    expect(token).toBeDefined();
    const user = await t.db.user.findUniqueOrThrow({
      where: { email },
      include: { sessions: true },
    });
    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
    expect(user.sessions).toHaveLength(1);
    expect(user.sessions[0]?.tokenHash).not.toBe(token);
  });

  it('sets a HttpOnly SameSite cookie, and a Secure __Host- one in production', async () => {
    await register();
    const dev = await post('login', { email, password: PASSWORD }).expect(200);
    expect(dev.get('Set-Cookie')?.[0]).toMatch(/^wta_session=.*HttpOnly; SameSite=Lax$/);

    const production = createTestApp({ NODE_ENV: 'production' });
    const prod = await production
      .agent()
      .post('/api/v1/auth/login')
      .send({ email, password: PASSWORD })
      .expect(200);
    expect(prod.get('Set-Cookie')?.[0]).toMatch(/^__Host-wta_session=.*Path=\/.*Secure/);
    await production.db.$disconnect();
  });

  it('ignores a role sent by the client', async () => {
    const { body } = await post('register', {
      displayName: 'Amina',
      email,
      password: PASSWORD,
      role: 'ADMIN',
    }).expect(201);
    expect(body.user.role).toBe('STUDENT');
  });

  it('rejects a taken email regardless of case, even for simultaneous requests', async () => {
    const send = (address: string) =>
      post('register', { displayName: 'Amina', email: address, password: PASSWORD });
    const results = await Promise.all([send(email), send(email.toUpperCase())]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(results.find((r) => r.status === 409)?.body.error).toMatchObject({
      code: 'EMAIL_TAKEN',
      fields: { email: expect.any(String) },
    });
  });

  it('reports every invalid field in the common error format', async () => {
    const { body } = await post('register', {
      displayName: '',
      email: 'nope',
      password: 'short',
    }).expect(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(body.error.fields).sort()).toEqual(['displayName', 'email', 'password']);
    expect(body.error.requestId).toEqual(expect.any(String));
  });
});

describe('login and logout', () => {
  it('gives the same answer for a wrong password and an unknown email', async () => {
    await register();
    const wrong = await post('login', { email, password: 'wrong-password' });
    const unknown = await post('login', { email: uniqueEmail(), password: PASSWORD });
    for (const { status, body } of [wrong, unknown]) {
      expect(status).toBe(401);
      expect(body.error.code).toBe('INVALID_CREDENTIALS');
    }
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  it('logout ends the session on the server, not just in the browser', async () => {
    const otherDevice = await register();
    const login = await post('login', { email, password: PASSWORD });
    const cookie = login.get('Set-Cookie')?.[0]?.split(';')[0] ?? '';
    const me = () => supertest(t.app).get('/api/v1/auth/me').set('Cookie', cookie);

    expect((await me()).body.user.email).toBe(email);
    await supertest(t.app).post('/api/v1/auth/logout').set('Cookie', cookie).expect(204);
    expect((await me()).body.user).toBeNull();
    expect((await otherDevice.get('/api/v1/auth/me')).body.user.email).toBe(email);
  });

  it('treats an expired or forged session as a guest', async () => {
    const agent = await register();
    await t.db.session.updateMany({
      where: { user: { email } },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect((await agent.get('/api/v1/auth/me')).body.user).toBeNull();
    const forged = await supertest(t.app)
      .get('/api/v1/auth/me')
      .set('Cookie', 'wta_session=forged');
    expect(forged.body.user).toBeNull();
  });

  it('suspension takes effect on open sessions and blocks login', async () => {
    const agent = await register();
    await t.db.user.update({ where: { email }, data: { status: 'SUSPENDED' } });
    expect((await agent.get('/api/v1/auth/me')).body.user).toBeNull();
    const { body } = await post('login', { email, password: PASSWORD }).expect(403);
    expect(body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  it('limits password guessing per account without locking out other accounts', async () => {
    await register();
    for (let i = 0; i < 8; i++) {
      await post('login', { email, password: 'wrong-password' }).expect(401);
    }
    const { body } = await post('login', { email, password: PASSWORD }).expect(429);
    expect(body.error.code).toBe('RATE_LIMITED');
    await post('login', { email: uniqueEmail(), password: PASSWORD }).expect(401);
  });
});

describe('password reset', () => {
  const NEW_PASSWORD = 'a-brand-new-password';
  const reset = (token: string | undefined) =>
    post('reset-password', { token, password: NEW_PASSWORD });

  const requestResetToken = async () => {
    await post('forgot-password', { email }).expect(202);
    await vi.waitFor(() => expect(t.mails).toHaveLength(1));
    const token = /#token=([\w-]+)/.exec(t.mails.pop()?.text ?? '')?.[1];
    expect(token).toBeDefined();
    return token;
  };

  it('changes the password, signs out every device and works once', async () => {
    const agent = await register();
    const token = await requestResetToken();
    await reset(token).expect(204);
    expect((await agent.get('/api/v1/auth/me')).body.user).toBeNull();
    await post('login', { email, password: PASSWORD }).expect(401);
    await post('login', { email, password: NEW_PASSWORD }).expect(200);

    const { body } = await reset(token).expect(400);
    expect(body.error.code).toBe('INVALID_RESET_TOKEN');
  });

  it('accepts only one of two simultaneous uses of a link', async () => {
    await register();
    const token = await requestResetToken();
    const results = await Promise.all([reset(token), reset(token)]);
    expect(results.map((r) => r.status).sort()).toEqual([204, 400]);
  });

  it('rejects an expired link and a link replaced by a newer one', async () => {
    await register();
    const first = await requestResetToken();
    const second = await requestResetToken();
    await reset(first).expect(400);
    await t.db.passwordResetToken.updateMany({
      where: { user: { email } },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await reset(second).expect(400);
  });

  it('answers the same for an unknown email and sends nothing', async () => {
    await post('forgot-password', { email }).expect(202, {});
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(t.mails).toHaveLength(0);
  });
});

describe('request safety', () => {
  it('rejects state-changing requests from another website', async () => {
    const { body } = await supertest(t.app)
      .post('/api/v1/auth/login')
      .set('Origin', 'https://evil.example')
      .send({ email, password: PASSWORD })
      .expect(403);
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('answers malformed JSON and unknown endpoints in the common format', async () => {
    const malformed = await t
      .agent()
      .post('/api/v1/auth/login')
      .type('json')
      .send('{"email":')
      .expect(400);
    expect(malformed.body.error.code).toBe('BAD_REQUEST');
    const missing = await t.agent().get('/api/v1/nope').expect(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('hides the details of unexpected errors', async () => {
    const agent = await register();
    vi.spyOn(t.db, '$queryRaw').mockRejectedValue(new Error('secret database detail'));
    const { body, text } = await agent.get('/api/v1/health').expect(500);
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(text).not.toContain('secret');
  });
});
