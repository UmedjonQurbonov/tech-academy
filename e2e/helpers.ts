import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test as base, expect } from '@playwright/test';

export const PASSWORD = 'correct-horse-battery';
const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? 'postgresql://wta:wta_local_only@127.0.0.1:5435/wta_e2e_test';

/**
 * Gives each test a fresh email and its own client address, because the API limits registrations
 * per address. Fails the test if the page logs an error.
 */
export const test = base.extend<{ email: string; noPageErrors: void }>({
  // Playwright reads fixture names from this pattern, so it must stay an object pattern.
  // eslint-disable-next-line no-empty-pattern
  email: async ({}, use, { project, testId }) => {
    await use(`${project.name}-${testId.slice(-8)}-${Date.now()}@example.com`);
  },
  // eslint-disable-next-line no-empty-pattern
  extraHTTPHeaders: async ({}, use) => {
    const address = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;
    await use({ 'X-Forwarded-For': address });
  },
  noPageErrors: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        // The browser itself reports every 4xx response, including the ones tests provoke.
        if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
          problems.push(message.text());
        }
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

/** Checks the current page with axe and for sideways scrolling, and saves a screenshot. */
export async function checkPage(page: Page, name: string) {
  // Every page sets its own title, so an empty one means that the page is still loading.
  await expect(page).toHaveTitle(/./);
  // Halfway through a change of colour the contrast is neither the old nor the new one.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((transition) => transition.finished),
    ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  await expectNoOverflow(page);
  const path = `test-results/screens/${test.info().project.name}-${name}.png`;
  await page.screenshot({ path, fullPage: true });
}

export async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `sideways scrolling on ${page.url()}`).toBe(0);
}

export async function fill(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

export async function openMenu(page: Page) {
  // isVisible() does not wait, so the admin sidebar or the header must be there first. The header
  // folds into a menu earlier for staff, so it has to know who is signed in.
  const signedIn = page.getByRole('button', { name: 'Sign out', includeHidden: true });
  const visitor = page.getByRole('link', { name: 'Sign in', includeHidden: true });
  await page
    .getByRole('complementary')
    .or(signedIn)
    .or(visitor)
    .first()
    .waitFor({ state: 'attached' });
  const toggle = page.getByRole('button', { name: 'Open menu' });
  if (await toggle.isVisible()) await toggle.click();
}

/** Fills in the registration form on the current page. */
export async function submitRegistration(page: Page, email: string, name = 'Amina') {
  await fill(page, { 'Your name': name, Email: email, Password: PASSWORD });
  await page.getByRole('button', { name: 'Create account' }).click();
}

export async function register(page: Page, email: string, name = 'Amina') {
  await page.goto('/register');
  await submitRegistration(page, email, name);
  await expect(page.getByRole('heading', { name: `Welcome back, ${name}.` })).toBeVisible();
}

export async function logOut(page: Page) {
  await openMenu(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/');
}

export async function logIn(page: Page, email: string, password: string) {
  await fill(page, { Email: email, Password: password });
  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
}

export function makeAdmin(email: string) {
  execFileSync('npx', ['tsx', 'scripts/create-admin.ts', '--email', email], {
    cwd: 'apps/api',
    shell: true,
    env: { ...process.env, DATABASE_URL },
  });
}

export { expect };
