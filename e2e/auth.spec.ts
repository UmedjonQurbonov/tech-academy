import { execFileSync } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const PASSWORD = 'correct-horse-battery';
const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? 'postgresql://wta:wta_local_only@127.0.0.1:5435/wta_e2e_test';

let problems: string[];
let email: string;

test.beforeEach(({ page }, { project, testId }) => {
  email = `${project.name}-${testId}-${Date.now()}@example.com`;
  problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    // The browser itself reports every 4xx response, including the ones tests provoke.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
      problems.push(message.text());
    }
  });
});

test.afterEach(() => expect(problems).toEqual([]));

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, 'horizontal overflow').toBe(0);
}

async function fill(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

async function openMenu(page: Page) {
  const toggle = page.getByRole('button', { name: 'Open menu' });
  if (await toggle.isVisible()) await toggle.click();
}

async function register(page: Page) {
  await page.goto('/register');
  await fill(page, { 'Your name': 'Amina', Email: email, Password: PASSWORD });
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Amina' })).toBeVisible();
}

async function logOut(page: Page) {
  await openMenu(page);
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/');
}

async function logIn(page: Page, password: string) {
  await fill(page, { Email: email, Password: password });
  await page.getByRole('button', { name: 'Log in' }).click();
}

async function resetLink(request: Page['request']): Promise<string> {
  const mailpit = 'http://127.0.0.1:8025/api/v1';
  let id: string | undefined;
  await expect(async () => {
    const found = await request.get(`${mailpit}/search`, { params: { query: `to:"${email}"` } });
    id = ((await found.json()) as { messages: { ID: string }[] }).messages[0]?.ID;
    expect(id).toBeDefined();
  }).toPass({ timeout: 10_000 });
  const message = (await (await request.get(`${mailpit}/message/${id}`)).json()) as {
    Text: string;
  };
  const link = /http\S+#token=\S+/.exec(message.Text)?.[0];
  expect(link).toBeDefined();
  return link ?? '';
}

test('public pages are accessible, titled and fit the screen', async ({ page }, { project }) => {
  for (const [path, title] of [
    ['/', /^Your Potential/],
    ['/login', /^Welcome back/],
    ['/register', /^Create your account/],
    ['/forgot-password', /^Reset your password/],
    ['/reset-password', /^This link is incomplete/],
    ['/no-such-page', /^Page not found/],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expectAccessible(page);
    await page.screenshot({
      path: `test-results/screens/${project.name}${path.replace('/', '-')}.png`,
      fullPage: true,
    });
  }
});

test('a visitor registers, edits the profile, logs out and returns', async ({ page }, {
  project,
}) => {
  // Asking for a protected page first leads back to it after signing in.
  await page.goto('/dashboard/profile');
  await expect(page).toHaveURL('/login');
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await expectAccessible(page);

  await fill(page, { 'Your name': 'Amina', Email: email, Password: PASSWORD });
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL('/dashboard/profile');

  await page.getByLabel('About you').fill('Curious about data.');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Your profile is saved.')).toBeVisible();
  await expectAccessible(page);
  await page.screenshot({ path: `test-results/screens/${project.name}-profile.png` });

  await page.goto('/dashboard');
  await expect(page.getByText('Curious about data.')).toBeVisible();
  await expectAccessible(page);
  await page.screenshot({ path: `test-results/screens/${project.name}-dashboard.png` });

  await logOut(page);
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
  await logIn(page, 'wrong-password');
  await expect(page.getByRole('alert')).toHaveText('The email or password is incorrect.');
  await logIn(page, PASSWORD);
  await expect(page.getByRole('heading', { name: 'Hello, Amina' })).toBeVisible();
});

test('a taken email is explained next to the field', async ({ page }) => {
  await register(page);
  await logOut(page);
  await page.goto('/register');
  await fill(page, { 'Your name': 'Amina', Email: email, Password: PASSWORD });
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByLabel('Email')).toHaveAccessibleDescription(/already exists/);
});

test('a forgotten password is reset through the emailed link', async ({ page, request }) => {
  await register(page);
  await logOut(page);
  await page.goto('/forgot-password');
  await fill(page, { Email: email });
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('status')).toContainText('reset link is on its way');

  const link = await resetLink(request);
  await page.goto(link);
  await fill(page, { 'New password': 'a-brand-new-password' });
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByText('Your password was changed.')).toBeVisible();
  await logIn(page, 'a-brand-new-password');
  await expect(page.getByRole('heading', { name: 'Hello, Amina' })).toBeVisible();

  await page.goto(link);
  await page.reload();
  await fill(page, { 'New password': 'another-password-1' });
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByRole('alert')).toContainText('expired or was already used');
});

test('only an administrator sees the users page', async ({ page }, { project }) => {
  await register(page);
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'You do not have access to this page',
  );
  expect((await page.request.get('/api/v1/admin/users')).status()).toBe(403);

  execFileSync('npx', ['tsx', 'scripts/create-admin.ts', '--email', email], {
    cwd: 'apps/api',
    shell: true,
    env: { ...process.env, DATABASE_URL },
  });
  await page.reload();
  await expect(page.getByRole('row', { name: new RegExp(email) })).toBeVisible();
  await expectAccessible(page);
  await page.screenshot({ path: `test-results/screens/${project.name}-admin.png` });
});
