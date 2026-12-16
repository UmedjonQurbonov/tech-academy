import type { Page } from '@playwright/test';
import { checkPage, expect, expectNoOverflow, makeAdmin, PASSWORD, test } from './helpers.ts';

const menu = { ru: 'Открыть меню', tg: 'Кушодани меню' };

async function openMenu(page: Page, language: 'ru' | 'tg') {
  await page.getByRole('banner').waitFor();
  const toggle = page.getByRole('button', { name: menu[language] });
  if (await toggle.isVisible()) await toggle.click();
}

const speak = (page: Page, language: string) =>
  page.addInitScript((value) => localStorage.setItem('language', value), language);

async function expectHeaderFits(page: Page, name: string) {
  if (test.info().project.name === 'mobile') return;
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const width of [1100, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expectNoOverflow(page);
    await page.getByRole('banner').screenshot({
      path: `test-results/screens/${name}-${width}.png`,
    });
  }
}

const pages = [
  '/',
  '/about',
  '/discover',
  '/discover/questions',
  '/discover/example',
  '/paths',
  '/paths/ux-ui-design',
  '/courses',
  '/mentor',
  '/reading-room',
  '/community',
  '/events',
  '/career-center',
  '/career-center/resume',
  '/login',
  '/register',
  '/privacy',
  '/nowhere',
];

for (const [language, home] of [
  ['ru', 'Главная'],
  ['tg', 'Асосӣ'],
] as const) {
  test(`public pages work in ${language}`, async ({ page }) => {
    test.setTimeout(180_000);
    await speak(page, language);
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('status')).toHaveCount(0);
      await checkPage(page, `${language}${path.replaceAll('/', '-')}`);
    }
    await page.goto('/');
    await openMenu(page, language);
    await expect(page.getByRole('link', { name: home, exact: true }).first()).toBeVisible();
    await checkPage(page, `${language}-menu`);
  });
}

test('a visitor changes the language and gets an account in it', async ({ page, email }) => {
  await page.goto('/register');
  await page.getByRole('banner').waitFor();
  const english = page.getByRole('button', { name: 'Open menu' });
  if (await english.isVisible()) await english.click();
  await expect(page.getByRole('button', { name: 'EN, English' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'RU, Русский' }).click();
  await expect(page.getByRole('heading', { name: 'Создайте аккаунт' })).toBeVisible();
  await expect(page).toHaveTitle(/^Создайте аккаунт/);

  const submit = page.getByRole('button', { name: 'Создать аккаунт' });
  await page.getByLabel('Электронная почта', { exact: true }).fill('not-an-email');
  await submit.click();
  await expect(
    page.getByText('Введите правильный адрес, например name@example.com.'),
  ).toBeVisible();
  await expect(page.getByText('Нужно не меньше 10 символов.')).toBeVisible();

  await page.getByLabel('Ваше имя', { exact: true }).fill('Амина');
  await page.getByLabel('Электронная почта', { exact: true }).fill(email);
  await page.getByLabel('Пароль', { exact: true }).fill(PASSWORD);
  await submit.click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Амина');
  await checkPage(page, 'ru-dashboard');

  await expectHeaderFits(page, 'ru-header');

  // The account remembers the new choice for emails.
  await openMenu(page, 'ru');
  await page.getByRole('button', { name: 'TJ, Тоҷикӣ' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tg');
  await checkPage(page, 'tg-dashboard');
  const me: unknown = await (await page.request.get('/api/v1/auth/me')).json();
  expect(me).toMatchObject({ user: { language: 'tg' } });

  // Staff have one more link in the header.
  await expectHeaderFits(page, 'tg-header');
  makeAdmin(email);
  await page.reload();
  await expectHeaderFits(page, 'tg-header-staff');
  await page.evaluate(() => localStorage.setItem('language', 'ru'));
  await page.reload();
  await expectHeaderFits(page, 'ru-header-staff');
});
