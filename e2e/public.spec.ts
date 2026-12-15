import { checkPage, expect, test } from './helpers.ts';

const DEMO = 'First Steps in Web Development';

test('public pages are accessible, titled and fit the screen', async ({ page }) => {
  test.setTimeout(90_000);
  for (const [path, title] of [
    ['/', /^Your Potential/],
    ['/about', /^About the academy/],
    ['/discover', /^Discover yourself/],
    ['/paths', /^Career paths/],
    ['/paths/data-analytics', /^Data Analytics/],
    ['/courses', /^Courses/],
    ['/courses/demo-first-steps-in-web-development', /^First Steps/],
    ['/privacy', /^Privacy Policy/],
    ['/terms', /^Terms of Service/],
    ['/login', /^Welcome back/],
    ['/register', /^Create your account/],
    ['/forgot-password', /^Reset your password/],
    ['/reset-password', /^This link is incomplete/],
    ['/no-such-page', /^Page not found/],
    ['/courses/no-such-course', /^Page not found/],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByText('Loading')).toHaveCount(0);
    await checkPage(page, `public${path.replaceAll('/', '_')}`);
  }
});

test('the catalogue filters, searches and remembers both in the address', async ({ page }) => {
  await page.goto('/courses');
  await expect(page.getByRole('link', { name: DEMO })).toBeVisible();
  await page.getByLabel('Career path').selectOption('Data Analytics');
  await expect(page.getByRole('link', { name: DEMO })).toBeHidden();
  await expect(page).toHaveURL(/path=data-analytics/);
  await page.goBack();
  await expect(page.getByRole('link', { name: DEMO })).toBeVisible();

  await page.getByLabel('Search courses').fill('web dev');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('link', { name: 'Design a Small App Screen' })).toBeHidden();
  await page.reload();
  await expect(page.getByLabel('Search courses')).toHaveValue('web dev');
  await expect(page.getByRole('link', { name: DEMO })).toBeVisible();

  await page.getByLabel('Level').selectOption('Advanced');
  await expect(page.getByText('No courses found')).toBeVisible();
  await page.getByRole('button', { name: 'Clear all filters' }).click();
  await expect(page.getByRole('link', { name: DEMO })).toBeVisible();
});
