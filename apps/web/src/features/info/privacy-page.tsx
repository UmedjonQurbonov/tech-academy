import { LegalPage } from './legal-page.tsx';

// Keep this in step with what the API really stores (apps/api/prisma/schema.prisma).
const text = `
## What we store

- **Account:** your name, email address, role and the date you joined.
- **Password:** only a one-way hash made with Argon2id. Nobody, including us, can read your password.
- **Profile:** the text about yourself, if you write one.
- **Learning:** the courses you enroll in, the lessons you complete and when.
- **Assessment:** your answers and results, if you take it while signed in or save a result to your account.
- **Events:** the events you register for.
- **Job applications:** what you write about yourself, the link you add and when you applied.
- **Saved items:** the courses and jobs you save for later.

Without an account, your assessment answers stay in your browser tab. They are sent to our server to calculate the result and are not stored there.

We do not ask for your age, address, phone number or payment details.

## Why we store it

We use this data to let you sign in, show your courses, suggest career paths, keep your progress, hold your seat at an event and pass on your job applications. If an event you registered for changes or is cancelled, we write to your email address. We do not sell it or use it for advertising.

## Who can see it

- **You** see all of it in your dashboard.
- **Teachers** see how many students a course has, not who they are.
- **Nobody else** sees your assessment answers or results on the site, not even teachers and administrators.
- **Administrators** see your name, email, role, account status and joining date, so they can manage access. They also read the job applications you send here.
- For events, administrators see how many people registered, not who they are.
- Some employers accept applications on their own website. What you enter there is covered by their rules, not ours.
- If you teach, your name is shown on your public courses.

## Cookies

We set one cookie. It keeps you signed in, and scripts on the page cannot read it. There are no analytics or advertising cookies.

Some lessons include a video from YouTube or Vimeo. When you open such a lesson, the video site receives your IP address and may set its own cookies.

## Technical records

Our server writes down the address and time of requests so that we can find and fix problems. These records do not contain passwords, cookies or form contents.

## How long we keep it

We keep your data while you have an account. Login sessions and password reset links are removed after they expire.

## Your choices

You can correct your name and profile at any time, cancel a registration before the event starts, remove saved items and withdraw an application. Withdrawing deletes its text from our database. Deleting an account from the dashboard is not available yet. It will be added before the academy opens to the public.
`;

export const PrivacyPage = () => <LegalPage path="/privacy" text={text} />;
