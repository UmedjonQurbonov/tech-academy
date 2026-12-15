import {
  checkPage,
  expect,
  fill,
  logIn,
  logOut,
  makeAdmin,
  PASSWORD,
  register,
  submitRegistration,
  test,
} from './helpers.ts';

const EVENT = 'Paper Prototype Workshop';
const JOB = 'Data Analytics Internship';

/** A date some days ahead as date fields take it, "2026-03-29". */
const daysAhead = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

test('a visitor finds an event, creates an account and registers', async ({ page, email }) => {
  await page.goto('/events');
  await page.getByLabel('Place').selectOption('In person');
  await expect(page.getByRole('link', { name: 'Study Together Online' })).toBeHidden();
  await page.getByRole('link', { name: EVENT }).click();
  await page.getByRole('link', { name: 'Create an account to register' }).click();
  await submitRegistration(page, email);

  // Registration leads back to the event.
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.getByText('You are registered.')).toBeVisible();
  await checkPage(page, 'event-registered');

  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Registered Events' })).toBeVisible();
  await checkPage(page, 'dashboard-events');
  await page.goto('/dashboard/events');
  await expect(page.getByRole('heading', { name: 'Coming up' })).toBeVisible();
  await checkPage(page, 'my-events');
  await page.getByRole('link', { name: EVENT }).click();

  await page.getByRole('button', { name: 'Cancel registration' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel registration' }).click();
  await expect(page.getByRole('button', { name: 'Register', exact: true })).toBeVisible();
  await page.goto('/dashboard/events');
  await expect(page.getByText('Nothing planned yet')).toBeVisible();
});

test('a student saves a job, applies for it and withdraws', async ({ page, email }) => {
  await register(page, email);
  await page.goto('/career-center');
  await page.getByLabel('Type').selectOption('Internship');
  await expect(page.getByRole('link', { name: 'Junior Web Developer' })).toBeHidden();
  await page.getByRole('link', { name: JOB }).click();

  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();

  await page.getByLabel('About you').fill('Too short');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('Write at least 20 characters')).toBeVisible();
  await page.getByLabel('About you').fill('I tidy every table I meet and enjoy questions.');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('You applied on')).toBeVisible();
  await checkPage(page, 'job-applied');

  await page.goto('/dashboard/bookmarks');
  await expect(page.getByRole('link', { name: JOB })).toBeVisible();
  await checkPage(page, 'bookmarks');

  await page.goto('/dashboard/career');
  await expect(page.getByText('I tidy every table')).toBeVisible();
  await checkPage(page, 'my-applications');
  await page.getByRole('link', { name: 'Open the job' }).click();
  await page.getByRole('button', { name: 'Withdraw application' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Withdraw', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Send application' })).toBeVisible();
  await page.getByRole('button', { name: 'Saved', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save for later' })).toBeVisible();
});

test('a guest who wants to save a course logs in and returns to it', async ({ page, email }) => {
  await register(page, email);
  await logOut(page);
  await page.goto('/courses/demo-first-steps-in-web-development');
  await page.getByRole('link', { name: 'Sign in to save' }).click();
  await logIn(page, email, PASSWORD);
  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
});

test('an administrator plans, changes and cancels an event', async ({ page, email }) => {
  const title = `Evening ${Date.now()}`;
  await register(page, email, 'Admin');
  await page.goto('/admin/events');
  await expect(page.getByRole('heading', { name: 'You do not have access' })).toBeVisible();
  makeAdmin(email);

  await page.goto('/admin/events/new');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByText('Enter the date and time.')).toHaveCount(2);
  await fill(page, {
    Title: title,
    Summary: 'An evening that exists only in a test.',
    Starts: `${daysAhead(10)}T18:00`,
    Ends: `${daysAhead(10)}T17:00`,
    Seats: '5',
  });
  await page.getByLabel('Time zone').selectOption('Asia/Tokyo');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByText('The end must be after the start.')).toBeVisible();
  await page.getByLabel('Ends').fill(`${daysAhead(10)}T19:30`);
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByText('Add a description before publishing.')).toBeVisible();
  await page.getByLabel('About the event').fill('Tea and questions.');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('The event is saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  await checkPage(page, 'manage-event');

  await page.getByRole('link', { name: 'View public page' }).click();
  await expect(page.getByText('18:00 to 19:30 (Tokyo time)')).toBeVisible();
  await expect(page.getByText('In your time zone:')).toBeVisible();
  await expect(page.getByText('5 seats left')).toBeVisible();
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.getByText('You are registered.')).toBeVisible();

  await page.goto('/admin/events');
  await checkPage(page, 'manage-events');
  await page.getByRole('link', { name: title }).click();
  await expect(page.getByText('1 person registered')).toBeVisible();
  await expect(page.getByLabel('Starts')).toHaveValue(`${daysAhead(10)}T18:00`);
  await page.getByRole('button', { name: 'Cancel event' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel event' }).click();
  await expect(page.getByText('A cancelled event cannot be changed.')).toBeVisible();
  await page.getByRole('link', { name: 'View public page' }).click();
  await expect(page.getByText('This event is cancelled.')).toBeVisible();
});

test('an administrator publishes a job, reads applications and closes it', async ({
  page,
  email,
}) => {
  const title = `Tester ${Date.now()}`;
  await register(page, email, 'Admin');
  makeAdmin(email);
  await page.goto('/admin/jobs/new');
  await fill(page, {
    Title: title,
    Employer: 'Test Employer',
    Summary: 'A job that exists only in a test.',
    'City or country': 'Dushanbe',
    'Last day to apply': daysAhead(30),
    'About the job': 'Check things carefully.',
  });
  await page.getByLabel('Career path').selectOption('Data Analytics');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();

  await page.getByRole('link', { name: 'View public page' }).click();
  await page.getByLabel('About you').fill('I notice what others miss, every day.');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('You applied on')).toBeVisible();

  await page.goto('/admin/jobs');
  await checkPage(page, 'manage-jobs');
  await page.getByRole('link', { name: title }).click();
  await expect(page.getByText('I notice what others miss')).toBeVisible();
  await checkPage(page, 'manage-job');
  await page.getByRole('button', { name: 'Close job' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close job' }).click();
  await expect(page.getByRole('button', { name: 'Publish again' })).toBeVisible();

  await page.goto(`/career-center?search=${encodeURIComponent(title)}`);
  await expect(page.getByText('No positions found')).toBeVisible();
});
