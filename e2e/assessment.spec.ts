import type { Page } from '@playwright/test';
import { checkPage, expect, openMenu, submitRegistration, test } from './helpers.ts';

const TOTAL = 15;
const progress = (page: Page, number: number) =>
  expect(page.getByText(`Question ${number} of ${TOTAL}`)).toBeVisible();

/** Answers from question `from` to question `to`, always choosing the option at `option`. */
async function answer(page: Page, from: number, to: number, option: number) {
  for (let number = from; number <= to; number++) {
    await progress(page, number);
    await page.getByRole('radio').nth(option).check();
    await page.getByRole('button', { name: number === TOTAL ? 'See my result' : 'Next' }).click();
  }
}

test('a guest discovers strengths, saves the result and takes it again', async ({
  page,
  email,
}) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await openMenu(page);
  await page.getByRole('banner').getByRole('link', { name: 'Discover yourself' }).click();
  await page.getByRole('link', { name: 'Start', exact: true }).click();

  // An answer is required, and going back keeps it.
  await progress(page, 1);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose the answer');
  await checkPage(page, 'assessment-error');
  await page.getByRole('radio').nth(0).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await progress(page, 2);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('radio').nth(0)).toBeChecked();
  await checkPage(page, 'assessment-question');

  // A reload continues from the first open question.
  await page.reload();
  await answer(page, 2, TOTAL, 0);
  await expect(page.getByRole('heading', { level: 1, name: 'Your result' })).toBeVisible();
  const firstPath = page.getByRole('heading', { level: 3 }).filter({ hasText: 'Management' });
  await expect(firstPath.first()).toBeVisible();
  await checkPage(page, 'assessment-guest-result');

  // Registration moves the result to the account.
  await page.getByRole('link', { name: 'Create an account' }).click();
  await submitRegistration(page, email);
  await expect(page).toHaveURL(/\/dashboard\/assessment\/[0-9a-f-]{36}$/);
  await expect(firstPath.first()).toBeVisible();
  await checkPage(page, 'assessment-result');

  // The second attempt is interrupted, and continues from the server.
  await page.getByRole('link', { name: 'Take it again' }).click();
  await answer(page, 1, 3, 1);
  await progress(page, 4);
  await page.goto('/dashboard/assessment');
  await expect(page.getByText(`You have answered 3 of ${TOTAL} questions.`)).toBeVisible();
  await checkPage(page, 'assessment-history');
  await page.getByRole('link', { name: 'Continue' }).click();
  await answer(page, 4, TOTAL, 1);
  await expect(page.getByRole('heading', { level: 1, name: 'Your result' })).toBeVisible();
  await page.getByRole('link', { name: 'All results' }).click();
  await expect(page.getByRole('link', { name: /^See the result/ })).toHaveCount(2);

  await page.goto('/dashboard');
  await expect(page.getByRole('link', { name: 'See your result' })).toBeVisible();
  await checkPage(page, 'dashboard-assessment');
});

test('the result page without answers leads to the introduction', async ({ page }) => {
  await page.goto('/discover/result');
  await expect(page).toHaveURL('/discover');
  await expect(page.getByRole('heading', { level: 1, name: 'Discover yourself' })).toBeVisible();
});
