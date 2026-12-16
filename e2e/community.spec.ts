import type { Page } from '@playwright/test';
import {
  checkPage,
  expect,
  fill,
  logIn,
  logOut,
  makeAdmin,
  openMenu,
  PASSWORD,
  register,
  submitRegistration,
  test,
} from './helpers.ts';

const BOOK = 'The Design of Everyday Things';

async function switchTo(page: Page, email: string) {
  await logOut(page);
  await page.goto('/login');
  await logIn(page, email, PASSWORD);
  await expect(page).toHaveURL('/dashboard');
}

test('a visitor joins the book club, reads and discusses', async ({ page, email }) => {
  await page.goto('/reading-room');
  await page.getByRole('button', { name: 'Philosophy' }).click();
  await expect(page.getByText('Showing 1 title')).toBeVisible();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByRole('link', { name: 'Read & Discuss: Focus and Calm' }).click();
  await expect(page.getByRole('heading', { name: 'Focus and Calm' }).first()).toBeVisible();
  await expect(page.getByText('Showing 3 titles')).toBeVisible();
  await checkPage(page, 'reading-list');

  await page.goto('/reading-room');
  await page.getByRole('link', { name: 'Open Book & Discussion' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(BOOK);
  await expect(page.getByText('Discussions are for members')).toBeVisible();
  await page.getByRole('link', { name: 'Join Book Club' }).click();
  await submitRegistration(page, email);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(BOOK);

  await page.getByRole('button', { name: 'Start reading' }).click();
  await page.getByLabel('I have read up to').selectOption('Chapter 3');
  await expect(page.getByText('Chapter 3 / 7')).toBeVisible();
  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();

  const thought = `My kettle has two buttons and no labels. ${email}`;
  await page.getByRole('button', { name: 'Post Reflection' }).click();
  await expect(page.getByText('Write something first.')).toBeVisible();
  await page.getByLabel('Share a reflection or question').fill(thought);
  await page.getByLabel('What it is about').selectOption('Chapter 2');
  await page.getByRole('button', { name: 'Post Reflection' }).click();
  const note = page.getByRole('listitem').filter({ hasText: thought });
  await expect(note).toContainText('Chapter 2');
  await note.getByRole('button', { name: 'Like' }).click();
  await expect(note.getByRole('button', { name: 'Like' })).toHaveAttribute('aria-pressed', 'true');
  await note.getByRole('button', { name: 'Reply' }).click();
  await note.getByLabel('Your comment').fill('I will draw a better one.');
  await note.getByRole('button', { name: 'Post comment' }).click();
  await expect(note.getByRole('button', { name: '1 Reply' })).toBeVisible();
  await checkPage(page, 'book-member');

  await page.goto('/reading-room');
  await expect(page.getByRole('progressbar', { name: /Reading progress/ })).toBeVisible();
  await checkPage(page, 'reading-room-member');
  await page.goto('/dashboard');
  await expect(page.getByText('Chapter 3 / 7')).toBeVisible();
  await checkPage(page, 'dashboard-reading');
});

test('a report reaches a moderator, who hides the post', async ({ page, email }) => {
  test.setTimeout(120_000);
  const title = `Question from ${email}`;
  const [author, reader, moderator] = ['author', 'reader', 'moderator'].map(
    (name) => `${name}-${email}`,
  ) as [string, string, string];

  await register(page, moderator, 'Malika');
  await switchToNew(page, author, 'Farida');
  await page.goto('/community');
  await page.getByRole('link', { name: 'New post' }).click();
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByText('Use at least 5 characters.')).toBeVisible();
  await checkPage(page, 'post-form');
  await fill(page, {
    Title: title,
    Text: 'How do you plan a week?\n\nI found https://example.com/plan. Is it good?',
    Tags: 'planning, First Week',
  });
  await page.getByLabel('Board').selectOption('Study help');
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page.getByRole('link', { name: 'https://example.com/plan' })).toHaveAttribute(
    'href',
    'https://example.com/plan',
  );
  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Title').fill(`${title}, changed`);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title}, changed`);
  const postUrl = page.url();

  await page.goto('/dashboard/community');
  await page.getByLabel('Let members open my page').check();
  await page.getByLabel('About you').fill('I study data in the evenings.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  await checkPage(page, 'my-community');

  await switchToNew(page, reader, 'Nigina');
  await page.goto('/community?tag=first-week');
  await checkPage(page, 'community-feed');
  await page.getByRole('link', { name: `${title}, changed` }).click();
  await page.getByLabel('Your comment').fill('Start with one hour a day.');
  await page.getByRole('button', { name: 'Post comment' }).click();
  await expect(page.getByText('Start with one hour a day.')).toBeVisible();
  await checkPage(page, 'post');
  await page.getByRole('link', { name: 'Farida' }).click();
  await expect(page.getByText('I study data in the evenings.')).toBeVisible();
  await checkPage(page, 'member');
  await page.goBack();
  await page.getByRole('button', { name: 'Report' }).click();
  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByText('Choose a reason.')).toBeVisible();
  await page.getByLabel('What is wrong?').selectOption('Advertising or spam');
  await checkPage(page, 'report-dialog');
  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByText('A moderator will read your report.')).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();

  // An administrator appoints the moderator.
  await switchToNew(page, email, 'Admin');
  makeAdmin(email);
  await page.goto(`/admin/users?search=${encodeURIComponent(moderator)}`);
  await page.getByRole('button', { name: `Change access for ${moderator}` }).click();
  await page.getByRole('dialog').getByLabel('Role').selectOption('Moderator');
  await page.getByRole('button', { name: 'Save access' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.goto('/dashboard');
  await switchTo(page, moderator);
  await openMenu(page);
  await page.getByRole('link', { name: 'Manage' }).click();
  await expect(page).toHaveURL('/admin/community');
  const report = page.getByRole('listitem').filter({ hasText: title });
  await expect(report).toContainText('Advertising or spam');
  await checkPage(page, 'admin-reports');
  await openMenu(page);
  await expect(page.getByRole('link', { name: /Reports/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Users & Students' })).toHaveCount(0);
  await page.goto('/admin/community');
  await report.getByRole('button', { name: 'Hide from everyone' }).click();
  await expect(report).toHaveCount(0);

  await page.goto(postUrl);
  await expect(page).toHaveTitle(/^Page not found/);
  await page.goto('/admin/community?status=HIDDEN');
  await report.getByRole('button', { name: 'Show it again' }).click();
  await expect(report).toHaveCount(0);
  await page.goto(postUrl);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title}, changed`);
});

test('a moderator adds a book and puts it on a reading list', async ({ page, email }) => {
  await register(page, email);
  makeAdmin(email);
  const name = `Notebook ${Date.now()}`;
  await page.goto('/admin/books/new');
  await fill(page, {
    Title: name,
    Author: 'A. Writer',
    Chapters: '4',
    Summary: 'A short book about taking notes.',
    'Questions to talk about': 'What do you write down?\nWhat do you forget?',
  });
  await checkPage(page, 'admin-book-form');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByText('Add a description before publishing.')).toBeVisible();
  await page.getByLabel('About the book').fill('It is about **notes**.');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('The book is saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('link', { name: 'View public page' })).toBeVisible();
  await page.goto('/admin/books');
  await expect(page.getByText('Book of the Month')).toBeVisible();
  await checkPage(page, 'admin-books');

  await page.goto('/admin/book-lists/new');
  await fill(page, { Title: `List ${name}`, Summary: 'For those who love paper.' });
  await page.getByLabel('Add a book').selectOption(name);
  await page.getByLabel('Add a book').selectOption('Meditations');
  await page.getByRole('button', { name: 'Move up: Meditations' }).click();
  await checkPage(page, 'admin-book-list');
  await page.getByRole('button', { name: 'Create list' }).click();
  await page.getByRole('link', { name: 'View public page' }).click();
  await expect(page.getByText('Showing 2 titles')).toBeVisible();
  const library = page.locator('#library').getByRole('listitem');
  await expect(library.first()).toContainText('Meditations');

  // The tests for phones and computers share a library, so this one tidies up.
  await page.goBack();
  await page.getByRole('button', { name: 'Delete list' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/admin/book-lists');
  await page.goto('/admin/books');
  await page.getByRole('link', { name }).click();
  await page.getByRole('button', { name: 'Archive' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Archive' }).click();
  await expect(page.getByRole('button', { name: 'Publish again' })).toBeVisible();
});

/** Signs out and continues as somebody new. */
async function switchToNew(page: Page, email: string, name: string) {
  await page.goto('/dashboard');
  await logOut(page);
  await register(page, email, name);
}
