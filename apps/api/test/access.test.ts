import supertest from 'supertest';
import { afterAll, expect, it } from 'vitest';
import { createTestApp, signInAs } from './helpers.ts';

const t = createTestApp();
afterAll(() => t.db.$disconnect());

/** Who may open each part of the management API. A new part belongs in this list. */
const parts = {
  stats: ['ADMIN'],
  users: ['ADMIN'],
  events: ['ADMIN'],
  jobs: ['ADMIN'],
  courses: ['TEACHER', 'ADMIN'],
  cohorts: ['TEACHER', 'ADMIN'],
  submissions: ['TEACHER', 'ADMIN'],
  books: ['MODERATOR', 'ADMIN'],
  'book-lists': ['MODERATOR', 'ADMIN'],
  reports: ['MODERATOR', 'ADMIN'],
};
const personal = [
  'activity',
  'applications',
  'bookmarks',
  'cohorts',
  'courses',
  'events',
  'notifications',
  'posts',
  'reading',
];

it('opens management only to the roles that need it', async () => {
  for (const role of ['STUDENT', 'TEACHER', 'MODERATOR', 'ADMIN'] as const) {
    const { agent } = await signInAs(t, role);
    for (const [part, roles] of Object.entries(parts)) {
      const { status } = await agent.get(`/api/v1/admin/${part}`);
      expect({ role, part, status }).toEqual({
        role,
        part,
        status: roles.includes(role) ? 200 : 403,
      });
    }
  }
});

it('opens nothing personal without a session', async () => {
  const paths = [
    ...Object.keys(parts).map((part) => `admin/${part}`),
    ...personal.map((part) => `me/${part}`),
    'mentor',
    'community/posts',
    'assessment/results',
  ];
  for (const path of paths) {
    const { status } = await supertest(t.app).get(`/api/v1/${path}`);
    expect({ path, status }).toEqual({ path, status: 401 });
  }
});

it('sends the security headers', async () => {
  const { headers } = await supertest(t.app).get('/api/v1/health').expect(200);
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['content-security-policy']).not.toMatch(/script-src[^;]*unsafe/);
  expect(headers).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'SAMEORIGIN',
    'cache-control': 'no-store',
  });
  expect(headers['strict-transport-security']).toBeDefined();
  expect(headers['x-powered-by']).toBeUndefined();
});
