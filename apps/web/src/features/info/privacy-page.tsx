import { LegalPage } from './legal-page.tsx';

// Keep this in step with what the API really stores (apps/api/prisma/schema.prisma).
const text = `
## What we store

- **Account:** your name, email address, role and the date you joined.
- **Password:** only a one-way hash made with Argon2id. Nobody, including us, can read your password.
- **Profile:** the text about yourself, if you write one.
- **Learning:** the courses you enroll in, the lessons you complete and when.
- **Cohorts:** your applications, what you write in them and the teacher's decision.
- **Assignments:** the texts and links you hand in, when you did it, and the teacher's answers.
- **Assessment:** your answers and results, if you take it while signed in or save a result to your account.
- **Aira, the AI mentor:** your settings, your conversations, and how many questions you asked on each day.
- **Events:** the events you register for.
- **Job applications:** what you write about yourself, the link you add and when you applied.
- **The Reading Room:** the books you read and how far you are.
- **Community:** your posts, notes on books, comments and likes, what you write for your community page and whether others can open it.
- **Reports:** if you report a text, your reason and a copy of that text.
- **Notifications:** what we told you on the site about your courses, events and texts.
- **Saved items:** the courses, books and jobs you save for later.

Without an account, your assessment answers stay in your browser tab. They are sent to our server to calculate the result and are not stored there.

We do not ask for your age, address, phone number or payment details.

## Why we store it

We use this data to let you sign in, show your courses, suggest career paths, answer your questions to Aira, keep your progress, publish what you write for other members, hold your seat at an event, pass your work and applications to your teachers, and pass on your job applications. We write to your email address when an event or a cohort you joined changes or is cancelled, and when a teacher answers your application or your work, and when your password or your account changes. We do not sell it or use it for advertising.

## Who can see it

- **You** see all of it in your dashboard.
- **Members** who are signed in see what you write in the community and in the discussions of books, together with your name. Your community page is closed until you open it to them. Visitors without an account and search engines see none of this. How far you are in a book is visible only to you.
- **Teachers** see how many students a course has. If you apply to a cohort of their course, they see your name, email address and application. If you hand in an assignment, they see your name and your work. Other students see none of this.
- **Nobody else** sees your assessment answers or results on the site, not even teachers and administrators.
- **Administrators** see your name, email, role, account status and joining date, so they can manage access. They also read the job applications you send here, and can see everything that teachers see.
- **Moderators** and administrators read reports, with the name of the person who sent them. The author of the reported text does not learn it.
- **Administrators** also see totals, such as how many people enrolled in a month or how many questions Aira was asked. These figures name nobody.
- For events, administrators see how many people registered, not who they are.
- Some employers accept applications on their own website. What you enter there is covered by their rules, not ours.
- If you teach, your name and what you write for your course pages are public. The text about yourself in your profile is not.

## Aira and Anthropic

Aira's answers are written by Claude, an AI model of the company Anthropic. When you ask a question, our server sends Anthropic that question and the latest messages of the conversation. If you allow it in the settings, your latest assessment result and the titles and progress of your courses go with them. Your name, email address and IP address are not sent. What you write yourself is sent as it is, so leave out private details.

Anthropic processes this data under its own terms. Nobody at the academy can read your conversations on the site.

## Cookies

We set one cookie. It keeps you signed in, and scripts on the page cannot read it. There are no analytics or advertising cookies.

Some lessons include a video from YouTube or Vimeo. When you open such a lesson, the video site receives your IP address and may set its own cookies.

## Technical records

Our server writes down the address and time of requests so that we can find and fix problems. These records do not contain passwords, cookies or form contents.

## How long we keep it

We keep your data while you have an account. Notifications are deleted after three months. Login sessions and password reset links are removed after they expire. You choose how long conversations with Aira are kept after the last message: one day, 30 days or a year.

## Your choices

You can delete any conversation with Aira, or stop using Aira, which deletes all of them at once.

You can correct your name and profile at any time, cancel a registration before the event starts, remove saved items and withdraw an application to a job or a cohort. Withdrawing deletes its text from our database. You can delete your posts, notes and comments. A text that somebody has reported stays in the report. You can change work you handed in until the teacher accepts it. An application that a teacher has declined, and work you handed in, stay stored while you have an account.

You can delete your account in the settings of your dashboard. This removes everything listed above from our database at once, including reports about your texts, and cannot be undone. Reports you sent about others stay without your name. Emails we have already sent you, and backup copies until they are replaced, are not affected.
`;

export const PrivacyPage = () => <LegalPage path="/privacy" text={text} />;
