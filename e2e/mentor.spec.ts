import { checkPage, expect, register, submitRegistration, test } from './helpers.ts';

test('a visitor meets Aira, agrees and talks to it', async ({ page, email }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Talk to Aira' }).click();
  await checkPage(page, 'mentor-intro');
  await page.getByRole('link', { name: 'Create an account to talk' }).click();
  await submitRegistration(page, email);
  await expect(page.getByRole('heading', { name: 'Before you talk to Aira' })).toBeVisible();
  await checkPage(page, 'mentor-consent');
  await page.getByRole('button', { name: 'Agree and start' }).click();
  await expect(page.getByText('30 questions left today')).toBeVisible();
  await checkPage(page, 'mentor-welcome');

  // A starter only fills in the field, and Enter sends it.
  await page.getByRole('button', { name: /^Explain the difference/ }).click();
  const field = page.getByLabel('Your question');
  await expect(field).toBeFocused();
  await field.press('Enter');
  await expect(page.getByText('Backend is what works behind it.')).toBeVisible();
  await expect(page).toHaveURL(/\/mentor\/[0-9a-f-]{36}$/);
  await expect(page.getByText('29 questions left today')).toBeVisible();
  await expect(field).toBeFocused();
  await checkPage(page, 'mentor-chat');

  await field.fill('LONG plan');
  await field.press('Shift+Enter');
  await expect(field).toHaveValue('LONG plan\n');
  await field.press('Enter');
  await expect(page.getByText(/Step 3\./)).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText('You stopped this answer.')).toBeVisible();

  // A question that fails comes back to the field, and the conversation stays as it was.
  await field.fill('FAIL please');
  await field.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Aira could not answer');
  await expect(field).toHaveValue('FAIL please');

  await page.reload();
  await expect(page.getByText('You stopped this answer.')).toBeVisible();
  await expect(page.getByText('FAIL please')).toBeHidden();
  await page.getByRole('button', { name: 'Delete conversation' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete conversation' }).click();
  await expect(page).toHaveURL('/mentor');
  await expect(
    page.getByRole('heading', { name: 'What would you like to talk about?' }),
  ).toBeVisible();
});

test('a student changes her settings and leaves Aira', async ({ page, email, isMobile }) => {
  await register(page, email);
  await page.getByRole('main').getByRole('link', { name: 'Talk to Aira' }).click();
  await page.getByRole('button', { name: 'Agree and start' }).click();
  await page.getByLabel('Your question').fill('FAIL at once');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL('/mentor');

  if (isMobile) await page.getByRole('button', { name: 'Conversations' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByLabel(/^Tell Aira my assessment/).check();
  await checkPage(page, 'mentor-settings');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByLabel(/^Tell Aira my assessment/)).toBeChecked();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByRole('heading', { name: 'Before you talk to Aira' })).toBeVisible();
});

test('an answer that fails as soon as it starts leads back to a new conversation', async ({
  page,
  email,
}) => {
  // React draws through message ports. Holding them back makes every device a slow one, on which
  // the failure arrives before the page has drawn the new address.
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- called with its port below
    const post = MessagePort.prototype.postMessage;
    MessagePort.prototype.postMessage = function (this: MessagePort, message: unknown) {
      setTimeout(() => post.call(this, message), 50);
    };
  });
  await register(page, email);
  await page.getByRole('main').getByRole('link', { name: 'Talk to Aira' }).click();
  await page.getByRole('button', { name: 'Agree and start' }).click();

  const id = '01a27ea6-0000-7000-8000-000000000000';
  const now = new Date().toISOString();
  const content = 'What is an API?';
  const events = [
    {
      type: 'start',
      conversation: { id, title: content, lastMessageAt: now },
      question: { id, role: 'STUDENT', content, status: 'COMPLETE', createdAt: now },
    },
    { type: 'error', message: 'Aira could not answer. Try again in a few minutes.' },
  ];
  const address = '**/api/v1/mentor/conversations';
  await page.route(address, (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(''),
    }),
  );
  const field = page.getByLabel('Your question');
  await field.fill(content);
  await field.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Aira could not answer');
  await expect(page).toHaveURL('/mentor');
  await expect(field).toHaveValue(content);

  // The next question opens its conversation as usual.
  await page.unroute(address);
  await field.press('Enter');
  await expect(page.getByText('Backend is what works behind it.')).toBeVisible();
  await expect(page).toHaveURL(/\/mentor\/[0-9a-f-]{36}$/);
});

for (const language of ['en', 'ru', 'tg']) {
  test(`the consent in ${language} names Google when Gemini answers`, async ({ page, email }) => {
    await page.route('**/api/v1/mentor', async (route) => {
      const response = await route.fetch();
      const overview = (await response.json()) as object;
      await route.fulfill({ response, json: { ...overview, provider: 'GOOGLE' } });
    });
    await register(page, email);
    await page.evaluate((value) => localStorage.setItem('language', value), language);
    await page.goto('/mentor');
    const main = page.getByRole('main');
    await expect(main.getByText(/Google.*Gemini/)).toBeVisible();
    await expect(main.getByText(/18/)).toBeVisible();
    await expect(main).not.toContainText('Anthropic');
    await checkPage(page, `mentor-consent-google-${language}`);
  });
}
