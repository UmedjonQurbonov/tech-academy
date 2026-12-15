import type { APIRequestContext } from '@playwright/test';
import {
  checkPage,
  expect,
  fill,
  logIn,
  logOut,
  PASSWORD,
  register,
  submitRegistration,
  test,
} from './helpers.ts';

async function resetLink(request: APIRequestContext, email: string): Promise<string> {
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

test('a visitor registers, edits the profile, logs out and returns', async ({ page, email }) => {
  // Asking for a protected page first leads back to it after signing in.
  await page.goto('/dashboard/profile');
  await expect(page).toHaveURL('/login');
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await checkPage(page, 'register-errors');

  await submitRegistration(page, email);
  await expect(page).toHaveURL('/dashboard/profile');
  await page.getByLabel('About you').fill('Curious about data.');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Your profile is saved.')).toBeVisible();
  await checkPage(page, 'profile');

  await page.goto('/dashboard');
  await expect(page.getByText('Curious about data.')).toBeVisible();
  await expect(page.getByText('Your first course is waiting')).toBeVisible();
  await checkPage(page, 'dashboard-empty');

  // Logging out of a protected page ends on the home page, not on a login form that remembers it.
  await page.goto('/dashboard/profile');
  await logOut(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your future');
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
  await logIn(page, email, 'wrong-password');
  await expect(page.getByRole('alert')).toHaveText('The email or password is incorrect.');
  await logIn(page, email, PASSWORD);
  await expect(page.getByRole('heading', { name: 'Welcome back, Amina.' })).toBeVisible();
});

test('a taken email is explained next to the field', async ({ page, email }) => {
  await register(page, email);
  await logOut(page);
  await page.goto('/register');
  await submitRegistration(page, email);
  await expect(page.getByLabel('Email')).toHaveAccessibleDescription(/already exists/);
});

test('a forgotten password is reset through the emailed link', async ({ page, request, email }) => {
  await register(page, email);
  await logOut(page);
  await page.goto('/forgot-password');
  await fill(page, { Email: email });
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('status')).toContainText('reset link is on its way');

  const link = await resetLink(request, email);
  await page.goto(link);
  await fill(page, { 'New password': 'a-brand-new-password' });
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByText('Your password was changed.')).toBeVisible();
  await logIn(page, email, 'a-brand-new-password');
  await expect(page.getByRole('heading', { name: 'Welcome back, Amina.' })).toBeVisible();

  await page.goto(link);
  await page.reload();
  await fill(page, { 'New password': 'another-password-1' });
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByRole('alert')).toContainText('expired or was already used');
});
