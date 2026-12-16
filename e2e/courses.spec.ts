import type { Page } from '@playwright/test';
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

test('a visitor enrolls in a course and learns it to the end', async ({ page, email }) => {
  await page.goto('/courses/demo-first-steps-in-web-development');
  // A cohort accepts applications, and the course is open at any pace as well.
  await expect(page.getByRole('heading', { name: 'Reserve your seat' })).toBeVisible();
  await checkPage(page, 'course');
  await page.getByRole('link', { name: 'Create an account to apply' }).click();
  await submitRegistration(page, email);

  // Registration leads back to the course.
  await page.getByRole('button', { name: 'Enroll in this course' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'What happens when you open a page' }),
  ).toBeVisible();
  await expect(page.getByText('0% Complete')).toBeVisible();
  await checkPage(page, 'lesson');

  await page.getByRole('button', { name: 'Complete and continue' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your first HTML file' })).toBeVisible();
  await expect(page.getByText('33% Complete')).toBeVisible();
  await checkPage(page, 'lesson-code');

  // Coming back later continues from the same lesson.
  await page.goto('/dashboard');
  await checkPage(page, 'dashboard');
  await page.getByRole('link', { name: /^Continue: First Steps/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your first HTML file' })).toBeVisible();

  await page.getByRole('button', { name: 'Complete and continue' }).click();
  await page.getByRole('button', { name: 'Mark as Completed' }).click();
  await expect(page.getByText('You have completed every lesson')).toBeVisible();
  await page.getByRole('button', { name: 'Mark as not completed' }).click();
  await expect(page.getByText('67% Complete')).toBeVisible();
});

test('an administrator appoints a teacher, who publishes a course', async ({ page, email }) => {
  test.setTimeout(90_000);
  const teacherEmail = `teacher-${email}`;
  const title = `Course ${Date.now()}`;
  await register(page, teacherEmail, 'Zarina');
  await page.goto('/admin/courses');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'You do not have access to this page',
  );
  await logOut(page);

  await register(page, email);
  makeAdmin(email);
  await page.goto('/admin/users');
  await page.getByLabel('Search by name or email').fill(teacherEmail);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('row')).toHaveCount(2);
  await checkPage(page, 'manage-users');
  await page.getByRole('button', { name: `Change access for ${teacherEmail}` }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Role').selectOption('Teacher');
  await checkPage(page, 'manage-access');
  await dialog.getByRole('button', { name: 'Save access' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('row', { name: new RegExp(teacherEmail) })).toContainText('Teacher');
  await logOut(page);

  await page.goto('/login');
  await logIn(page, teacherEmail, PASSWORD);
  await expect(page.getByRole('heading', { name: 'Welcome back, Zarina.' })).toBeVisible();
  await page.goto('/admin');
  await expect(page.getByText('No courses here')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0);

  await page.getByRole('link', { name: 'New course' }).click();
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByLabel('Career path')).toHaveAccessibleDescription('Choose a career path.');
  await fill(page, { Title: title, Summary: 'A course made by a test.' });
  await page.getByLabel('Career path').selectOption('IT Administration');
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('alert')).toContainText('needs a description');
  await page.getByLabel('What students will be able to do').fill('Stay safe online\nHelp others');
  await page.getByLabel('About the course').fill('All about **safety**.');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('Course details are saved.')).toBeVisible();

  await page.getByLabel('Module title').fill('Basics');
  await page.getByRole('button', { name: 'Add module' }).click();
  for (const name of ['Passwords', 'Phishing']) {
    await page.getByRole('link', { name: 'Add a lesson to Basics' }).click();
    await expect(page.getByRole('heading', { name: 'New lesson' })).toBeVisible();
    await page.getByLabel('Title', { exact: true }).fill(name);
    await page.getByLabel('Lesson text').fill(`## About ${name}\n\n<img src=x onerror=alert(1)>`);
    await page.getByRole('button', { name: 'Preview' }).click();
    await expect(page.getByRole('heading', { name: `About ${name}` })).toBeVisible();
    if (name === 'Phishing') {
      await page.getByRole('button', { name: 'Add a material' }).click();
      await page.getByRole('checkbox', { name: 'Students hand in this task' }).check();
      await page.getByLabel('Due at the end of week').fill('1');
      await page.getByRole('button', { name: 'Save lesson' }).click();
      await expect(page.getByRole('textbox', { name: 'Task' })).toHaveAccessibleDescription(
        /Describe the task/,
      );
      await page.getByRole('textbox', { name: 'Task' }).fill('Find a suspicious letter.');
      await page.getByRole('button', { name: 'Save lesson' }).click();
      await expect(page.getByLabel('Link to material 1')).toHaveAccessibleDescription(
        'Add a link.',
      );
      await page.getByLabel('Name of material 1').fill('Checklist');
      await page.getByLabel('Link to material 1').fill('https://example.com/checklist.pdf');
    }
    await checkPage(page, 'manage-lesson');
    await page.getByRole('button', { name: 'Save lesson' }).click();
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Move "Phishing" up' }).click();
  await expect(page.getByRole('button', { name: 'Move "Phishing" up' })).toBeDisabled();

  // Leaving a half-written lesson asks first.
  await page.getByRole('link', { name: 'Passwords', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Edit lesson' })).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill('Passwords and more');
  await page.getByRole('link', { name: title }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Passwords and more');
  await page.getByRole('button', { name: 'Save lesson' }).click();
  await expect(page.getByRole('link', { name: 'Passwords and more' })).toBeVisible();

  await page.getByRole('button', { name: 'Publish' }).click();
  await page.getByRole('link', { name: 'View public page' }).waitFor();
  await checkPage(page, 'manage-course');
  await page.getByRole('link', { name: 'View public page' }).click();
  await expect(page.getByRole('region', { name: 'Lead instructor' })).toContainText('Zarina');
  await expect(page.getByRole('listitem').filter({ hasText: 'Phishing' }).last()).toBeVisible();

  await page.goto('/admin/courses');
  await checkPage(page, 'manage-courses');
  await page.getByRole('link', { name: title }).click();
  await page.getByRole('button', { name: 'Archive course' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Archive course' }).click();
  await expect(page.getByRole('button', { name: 'Publish again' })).toBeVisible();
});

async function switchTo(page: Page, email: string) {
  // A lesson has no site header, so there is no sign out button on it.
  await page.goto('/dashboard');
  await logOut(page);
  await page.goto('/login');
  await logIn(page, email, PASSWORD);
  await expect(page).toHaveURL('/dashboard');
}

test('a student joins a cohort, hands in work and reads the answer', async ({ page, email }) => {
  test.setTimeout(120_000);
  const studentEmail = `student-${email}`;
  const name = `Madina ${String(Date.now()).slice(-6)}`;
  await register(page, studentEmail, name);
  await page.goto('/courses/demo-design-a-small-app-screen');
  await page.getByRole('button', { name: 'Apply to Cohort' }).click();
  const why = page.getByLabel('What excites you about this track?');
  await expect(why).toHaveAccessibleDescription(/at least 20 characters/);
  await why.fill('I want to design an app for my village.');
  await page.getByRole('button', { name: 'Apply to Cohort' }).click();
  await expect(page.getByRole('heading', { name: 'Your application is sent' })).toBeVisible();
  await checkPage(page, 'cohort-applied');
  await logOut(page);

  await register(page, email, 'Elena');
  makeAdmin(email);
  await page.goto('/admin/cohorts');
  await checkPage(page, 'manage-cohorts');
  await page.getByRole('link', { name: 'Design a Small App Screen' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  await checkPage(page, 'manage-cohort');
  await page.getByRole('button', { name: `Approve ${name}` }).click();
  await expect(page.getByRole('listitem').filter({ hasText: name })).toContainText('Approved');

  await switchTo(page, studentEmail);
  await expect(page.getByText('You have a place', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Open the meeting link/ })).toBeVisible();
  await page.goto('/dashboard/courses');
  await checkPage(page, 'my-cohorts');
  await page.getByRole('link', { name: 'Open the course Design a Small App Screen' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'A ten-minute interview' }),
  ).toBeVisible();
  await expect(page.getByText(/^Due /)).toBeVisible();
  await page.getByRole('button', { name: 'Submit Assignment' }).click();
  const work = page.getByLabel('Your work', { exact: true });
  await expect(work).toHaveAccessibleDescription(/Write about your work/);
  await work.fill('She plans meals on the fridge door.');
  await page.getByLabel('Link to your work').fill('https://example.com/notes');
  await page.getByRole('button', { name: 'Submit Assignment' }).click();
  await expect(page.getByText('Submitted, waiting for an answer')).toBeVisible();
  await checkPage(page, 'assignment');

  await switchTo(page, email);
  await page.goto('/admin/submissions');
  await checkPage(page, 'manage-submissions');
  await page.getByRole('link', { name: new RegExp(`^${name}`) }).click();
  await page.getByRole('button', { name: 'Ask for changes' }).click();
  const answer = page.getByLabel('Your answer');
  await expect(answer).toHaveAccessibleDescription(/Say what to change/);
  await answer.fill('What surprised you most?');
  await page.getByRole('button', { name: 'Ask for changes' }).click();
  await expect(page.getByText('Your answer is saved.')).toBeVisible();
  await checkPage(page, 'manage-submission');

  await switchTo(page, studentEmail);
  await page.getByRole('link', { name: 'Open the course Design a Small App Screen' }).click();
  await expect(page.getByText('What surprised you most?')).toBeVisible();
  await checkPage(page, 'assignment-answer');
  await page.getByLabel('Your work', { exact: true }).fill('She never opens the calendar.');
  await page.getByRole('button', { name: 'Submit Again' }).click();
  await expect(page.getByText('Submitted, waiting for an answer')).toBeVisible();
});

test('a teacher plans a cohort and introduces herself', async ({ page, email }) => {
  await register(page, email, 'Nigina');
  makeAdmin(email);
  await page.goto('/dashboard/profile');
  await page.getByLabel('What you do').fill('Data analyst');
  await page.getByRole('button', { name: 'Save for students' }).click();
  await expect(page.getByText('Students can see it now.')).toBeVisible();
  await checkPage(page, 'profile-teacher');

  await page.goto('/admin/courses');
  await page.getByRole('link', { name: 'Asking Good Questions of Data' }).click();
  await page.getByRole('link', { name: 'Plan a cohort' }).click();
  await page.getByRole('button', { name: 'Create cohort' }).click();
  await expect(page.getByLabel('First day')).toHaveAccessibleDescription(/Enter a date/);
  await fill(page, { 'First day': '2020-01-15', Weeks: '2', 'Hours a week': '3' });
  await checkPage(page, 'manage-cohort-new');
  await page.getByRole('button', { name: 'Create cohort' }).click();
  await page.getByRole('button', { name: 'Open applications' }).click();
  await expect(page.getByRole('alert')).toContainText('not in the past');
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('link', { name: 'Plan a cohort' })).toBeVisible();
});
