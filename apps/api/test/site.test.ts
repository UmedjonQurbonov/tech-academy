import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import supertest from 'supertest';
import { beforeEach, expect, it } from 'vitest';
import { createTestApp, ORIGIN, signInAs } from './helpers.ts';

let t: ReturnType<typeof createTestApp>;
beforeEach(() => {
  const webDist = mkdtempSync(join(tmpdir(), 'wta-site-'));
  writeFileSync(join(webDist, 'index.html'), '<head><!--server-meta--></head>');
  t = createTestApp({}, webDist);
  return async () => {
    await t.db.$disconnect();
    rmSync(webDist, { recursive: true });
  };
});

const open = (path: string) => supertest(t.app).get(path);

it('serves public pages with their own title, description and preview', async () => {
  const { text } = await open('/about/').expect(200);
  expect(text).toContain('<title data-server-meta>About the academy | Women in Tech Academy');
  expect(text).toContain('property="og:title" content="About the academy"');
  expect(text).toContain(`content="${ORIGIN}/og.png"`);
});

it('describes a published course and escapes its text', async () => {
  const teacher = await signInAs(t, 'TEACHER');
  const path = await t.db.careerPath.findFirstOrThrow();
  const course = await t.db.course.create({
    data: {
      slug: 'escape-test',
      title: 'A "quoted" <script> $& course',
      summary: 'Summary',
      level: 'BEGINNER',
      format: 'READING',
      careerPathId: path.id,
      teacherId: teacher.id,
    },
  });
  await open('/courses/escape-test').expect(404);
  await t.db.course.update({ where: { id: course.id }, data: { status: 'PUBLISHED' } });
  const { text } = await open('/courses/escape-test').expect(200);
  expect(text).toContain('A &quot;quoted&quot; &lt;script&gt; $&amp; course');
  expect(text).not.toContain('<script>');
});

it('answers 404 for pages that do not exist and hides private ones from search', async () => {
  for (const path of [
    '/nope',
    '/courses/nope',
    '/paths/nope',
    '/events/nope',
    '/career-center/nope',
    '/career-center/jobs/nope',
    '/constructor',
    '/discover/nope',
  ]) {
    expect((await open(path).expect(404)).text).toContain('noindex');
  }
  await open('/index.html').expect(301).expect('Location', '/');
  for (const path of [
    '/dashboard/courses',
    '/discover/questions',
    '/discover/result',
    '/discover/example',
  ]) {
    expect((await open(path).expect(200)).text).toContain('noindex');
  }
  expect((await open('/assets/nope.js').expect(404)).type).toBe('application/json');
});

it('leads from the former address of a career path to the new one', async () => {
  await open('/paths/cybersecurity').expect(301).expect('Location', '/paths/it-administration');
  await open('/paths/it-administration').expect(200);
});
