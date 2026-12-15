import type { Page } from '@playwright/test';
import {
  checkPage,
  expect,
  logIn,
  logOut,
  openMenu,
  PASSWORD,
  submitRegistration,
  test,
} from './helpers.ts';

const TOTAL = 20;
const PER_MODULE = 3;
const progress = (page: Page, number: number) =>
  expect(page.getByText(`Question ${String(number).padStart(2, '0')} / ${TOTAL}`)).toBeVisible();

/** Answers from question `from` to question `to`, always choosing the option at `option`. */
async function answer(page: Page, from: number, to: number, option: number) {
  for (let number = from; number <= to; number++) {
    await progress(page, number);
    await page.getByRole('radio').nth(option).check();
    const next = number === TOTAL ? 'See my result' : 'Continue';
    await page.getByRole('button', { name: next }).click();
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
  await page.getByRole('link', { name: 'Start Assessment' }).first().click();

  // An answer is required, and going back keeps it.
  await progress(page, 1);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose the answer');
  await checkPage(page, 'assessment-error');
  await page.getByRole('radio').nth(0).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await progress(page, 2);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('radio').nth(0)).toBeChecked();
  await checkPage(page, 'assessment-question');

  // Leaving keeps the answers, and coming back continues from the first open question.
  await page.getByRole('button', { name: 'Exit' }).click();
  await expect(page).toHaveURL('/discover');
  await page.goto('/discover/questions');
  await answer(page, 2, PER_MODULE, 0);

  // Sections open in order, and finished ones can be visited again.
  const sections = page.getByRole('navigation', { name: 'Sections' });
  await expect(sections.getByRole('button', { name: 'Creative' })).toBeDisabled();
  await sections.getByRole('button', { name: 'Logic' }).click();
  await progress(page, 1);
  await sections.getByRole('button', { name: 'Analytical' }).click();
  await answer(page, PER_MODULE + 1, TOTAL, 0);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /^Welcome to your\s*strengths profile\.$/,
  );
  await expect(page.getByRole('img', { name: /^Skill Dimensions: Analytical \d+/ })).toBeVisible();
  const matches = page.getByRole('listitem').filter({ hasText: 'Suggested learning path' });
  await expect(matches).toHaveCount(3);
  const first = (await matches.first().getByRole('heading', { level: 3 }).textContent()) ?? '';
  await checkPage(page, 'assessment-guest-result');

  // Registration moves the result to the account.
  await page.getByRole('link', { name: 'Create an account' }).click();
  await submitRegistration(page, email);
  await expect(page).toHaveURL(/\/dashboard\/assessment\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('profile, Amina.');
  await expect(matches.first().getByRole('heading', { level: 3 })).toHaveText(first);
  await checkPage(page, 'assessment-result');

  // The second attempt is interrupted before "Continue", and goes on from the server.
  await page.getByRole('link', { name: 'Retake Assessment' }).click();
  await answer(page, 1, 3, 1);
  await progress(page, 4);
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Save & Exit' }).click();
  await expect(page.getByText(`You have answered 4 of ${TOTAL} questions.`)).toBeVisible();
  await checkPage(page, 'assessment-history');
  await logOut(page);
  await page.goto('/login');
  await logIn(page, email, PASSWORD);
  await expect(page.getByRole('heading', { name: 'Welcome back, Amina.' })).toBeVisible();
  await page.goto('/dashboard/assessment');
  await page.getByRole('link', { name: 'Continue' }).click();
  await answer(page, 5, TOTAL, 1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('profile, Amina.');
  await page.getByRole('link', { name: 'All results' }).click();
  await expect(page.getByRole('link', { name: /^See the result/ })).toHaveCount(2);

  await page.goto('/dashboard');
  await expect(page.getByRole('link', { name: 'See your result' })).toBeVisible();
  await checkPage(page, 'dashboard-assessment');
});

test('the result page without answers leads to the introduction', async ({ page }) => {
  await page.goto('/discover/result');
  await expect(page).toHaveURL('/discover');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Discover Your Strengths' }),
  ).toBeVisible();
});
