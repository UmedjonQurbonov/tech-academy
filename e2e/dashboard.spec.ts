import type { Page } from '@playwright/test';
import {
  checkPage,
  expect,
  expectNoOverflow,
  fill,
  logIn,
  logOut,
  makeAdmin,
  PASSWORD,
  register,
  test,
} from './helpers.ts';

const bell = (page: Page) =>
  page
    .getByRole('banner')
    .getByRole('link', { name: /^Notifications/ })
    .filter({ visible: true });

test('an administrator reads the figures and answers an application, the student is told', async ({
  page,
  email,
}) => {
  test.setTimeout(120_000);
  const studentEmail = `student-${email}`;
  const name = `Safina ${String(Date.now()).slice(-6)}`;
  await register(page, studentEmail, name);
  await expect(bell(page)).toHaveAccessibleName('Notifications');
  await page.goto('/reading-room/the-design-of-everyday-things');
  await page.getByRole('button', { name: 'Start reading' }).click();
  await expect(page.getByLabel('I have read up to')).toBeVisible();
  await page.goto('/courses/demo-asking-good-questions-of-data');
  await page.getByRole('button', { name: 'Enroll in this course' }).click();
  await page.getByRole('button', { name: 'Complete and continue' }).click();
  await expect(page.getByText('50% Complete')).toBeVisible();
  await page.goto('/courses/demo-design-a-small-app-screen');
  await page.getByRole('button', { name: 'Apply to Cohort' }).click();
  await page
    .getByLabel('What excites you about this track?')
    .fill('I want to design an app for my village.');
  await page.getByRole('button', { name: 'Apply to Cohort' }).click();
  await expect(page.getByRole('heading', { name: 'Your application is sent' })).toBeVisible();
  await logOut(page);

  await register(page, email, 'Elena');
  makeAdmin(email);
  await page.goto('/admin');
  await expect(page).toHaveURL('/admin/overview');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Operations Overview');
  await page.getByText('Show as a table').click();
  const table = page.getByRole('region', { name: 'Enrollments and assessments by month' });
  await expect(table.getByRole('row')).toHaveCount(7);
  await checkPage(page, 'admin-overview');
  await page.getByRole('button', { name: `Approve ${name}` }).click();
  await expect(page.getByText(`${name} — Design a Small App Screen`)).toHaveCount(0);
  if (test.info().project.name === 'desktop') {
    await page.goto('/dashboard');
    for (const width of [1100, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(bell(page)).toBeVisible();
      await expectNoOverflow(page);
    }
    await page.screenshot({ path: 'test-results/screens/desktop-header-admin.png' });
  }
  await page.goto('/dashboard');
  await logOut(page);

  await page.goto('/login');
  await logIn(page, studentEmail, PASSWORD);
  await expect(bell(page)).toHaveAccessibleName('Notifications, 1 unread');
  await checkPage(page, 'dashboard-full');
  await bell(page).click();
  await expect(page).toHaveURL('/dashboard/notifications');
  await checkPage(page, 'notifications');
  await page.getByRole('button', { name: 'Mark all read' }).click();
  await expect(bell(page)).toHaveAccessibleName('Notifications');
  await page.getByRole('link', { name: /^You have a place in the cohort/ }).click();
  await expect(page).toHaveURL('/dashboard/courses');
});

test('a student changes the password and deletes the account', async ({ page, email }) => {
  const newPassword = 'a-brand-new-password';
  await register(page, email);
  await page.getByRole('link', { name: 'Settings' }).click();
  await fill(page, { 'Current password': 'wrong-password', 'New password': newPassword });
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByLabel('Current password', { exact: true })).toHaveAccessibleDescription(
    'This is not your current password.',
  );
  await fill(page, { 'Current password': PASSWORD });
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText('Your password is changed.')).toBeVisible();
  await checkPage(page, 'settings');

  await page.getByRole('button', { name: 'Delete my account' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Delete for good' }).click();
  await expect(dialog.getByText('Enter your current password.')).toBeVisible();
  await checkPage(page, 'delete-account');
  await dialog.getByLabel('Current password', { exact: true }).fill(newPassword);
  await dialog.getByRole('button', { name: 'Delete for good' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/login');
  await logIn(page, email, newPassword);
  await expect(page.getByRole('alert')).toHaveText('The email or password is incorrect.');
});
