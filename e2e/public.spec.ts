import { checkPage, expect, expectNoOverflow, openMenu, test } from './helpers.ts';

const DEMO = 'First Steps in Web Development';

test('public pages are accessible, titled and fit the screen', async ({ page }) => {
  test.setTimeout(150_000);
  for (const [path, title] of [
    ['/', /^Your Potential/],
    ['/about', /^About the academy/],
    ['/discover', /^Discover yourself/],
    ['/discover/example', /^Sample result/],
    ['/paths', /^Career paths/],
    ['/paths/data-analytics', /^Data Analytics/],
    ['/courses', /^Courses/],
    ['/courses/demo-first-steps-in-web-development', /^First Steps/],
    ['/reading-room', /^The Reading Room/],
    ['/reading-room/the-design-of-everyday-things', /^The Design of Everyday Things/],
    ['/community', /^Community/],
    ['/events', /^Events/],
    ['/events/demo-paper-prototype-workshop', /^Paper Prototype/],
    ['/career-center', /^Career Center/],
    ['/career-center/resume', /^A resume/],
    ['/career-center/portfolio', /^A portfolio/],
    ['/career-center/interview', /^Preparing/],
    ['/career-center/internships', /^Finding an internship/],
    ['/career-center/jobs/demo-data-internship', /^Data Analytics Internship/],
    ['/privacy', /^Privacy Policy/],
    ['/terms', /^Terms of Service/],
    ['/login', /^Welcome back/],
    ['/register', /^Create your account/],
    ['/forgot-password', /^Reset your password/],
    ['/reset-password', /^This link is incomplete/],
    ['/no-such-page', /^Page not found/],
    ['/courses/no-such-course', /^Page not found/],
    ['/reading-room/no-such-book', /^Page not found/],
    ['/events/no-such-event', /^Page not found/],
    ['/career-center/no-such-guide', /^Page not found/],
    ['/career-center/jobs/no-such-job', /^Page not found/],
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
  const path = page.getByRole('button', { name: 'Data Analytics' });
  await path.click();
  await expect(path).toHaveAttribute('aria-pressed', 'true');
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

test('a former address of a career path leads to the new one', async ({ page }) => {
  await page.goto('/paths/software-development');
  await expect(page).toHaveURL('/paths/frontend-development');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Frontend Development');
});

test('pages fit every screen width', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile', 'The test sets its own widths.');
  for (const path of [
    '/',
    '/discover',
    '/discover/example',
    '/courses',
    '/reading-room',
    '/reading-room/the-design-of-everyday-things',
    '/community',
    '/events',
    '/career-center',
    '/paths/data-analytics',
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Loading')).toHaveCount(0);
    for (const width of [320, 768, 1024, 1100, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoOverflow(page);
    }
  }
});

test('the mobile menu opens, closes with Escape and leads to pages', async ({ page }) => {
  test.skip(test.info().project.name === 'desktop', 'Wide screens have no menu button.');
  await page.goto('/');
  await openMenu(page);
  await checkPage(page, 'menu');
  const programs = page.getByRole('banner').getByRole('link', { name: 'Programs', exact: true });
  await page.keyboard.press('Escape');
  await expect(programs).toBeHidden();
  await openMenu(page);
  await programs.click();
  await expect(page).toHaveURL('/courses');
  await expect(programs).toBeHidden();
});

test('keyboard focus is always visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const { outlineStyle, outlineWidth } = getComputedStyle(
        document.activeElement ?? document.body,
      );
      return `${outlineStyle} ${outlineWidth}`;
    });
    expect(outline).toBe('solid 2px');
  }
});
