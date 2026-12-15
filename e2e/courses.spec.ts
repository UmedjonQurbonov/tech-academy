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
  await page.getByRole('link', { name: 'Create an account to start' }).click();
  await submitRegistration(page, email);

  // Registration leads back to the course.
  await page.getByRole('button', { name: 'Enroll in this course' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'What happens when you open a page' }),
  ).toBeVisible();
  await expect(page.getByText('0 of 3 lessons completed')).toBeVisible();
  await checkPage(page, 'lesson');

  await page.getByRole('button', { name: 'Complete and continue' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your first HTML file' })).toBeVisible();
  await expect(page.getByText('1 of 3 lessons completed')).toBeVisible();
  await checkPage(page, 'lesson-code');

  // Coming back later continues from the same lesson.
  await page.goto('/dashboard');
  await checkPage(page, 'dashboard');
  await page.getByRole('link', { name: /^Continue First Steps/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your first HTML file' })).toBeVisible();

  await page.getByRole('button', { name: 'Complete and continue' }).click();
  await page.getByRole('button', { name: 'Complete lesson' }).click();
  await expect(page.getByText('You have completed every lesson')).toBeVisible();
  await page.getByRole('button', { name: 'Mark as not completed' }).click();
  await expect(page.getByText('2 of 3 lessons completed')).toBeVisible();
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
  await expect(page.getByRole('definition').filter({ hasText: 'Zarina' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Phishing' }).last()).toBeVisible();

  await page.goto('/admin/courses');
  await checkPage(page, 'manage-courses');
  await page.getByRole('link', { name: title }).click();
  await page.getByRole('button', { name: 'Archive course' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Archive course' }).click();
  await expect(page.getByRole('button', { name: 'Publish again' })).toBeVisible();
});
