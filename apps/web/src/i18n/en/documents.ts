import type { GuidePath } from '../../features/career/guide-paths.ts';

export interface Documents {
  privacy: string;
  terms: string;
  guides: Record<GuidePath, string>;
}

// Keep this in step with what the API really stores (apps/api/prisma/schema.prisma), and the
// translations in step with this.
const privacy = `
## What we store

- **Account:** your name, email address, role, the language of emails and the date you joined.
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

## Aira and the companies behind it

Aira's answers are written by an AI model of another company: Claude by Anthropic or Gemini by Google. Before your first question the site tells you which one it is and asks for your agreement. If the company changes, it asks again. When you ask a question, our server sends this company that question and the latest messages of the conversation. If you allow it in the settings, your latest assessment result and the titles and progress of your courses go with them. Your name, email address and IP address are not sent. What you write yourself is sent as it is, so leave out private details.

The company processes this data under its own terms. Google may use questions and answers to improve its products, its staff may read them, and its model is only for people aged 18 or over. Nobody at the academy can read your conversations on the site.

## Cookies and browser storage

We set one cookie. It keeps you signed in, and scripts on the page cannot read it. The language you choose is kept in the storage of your browser. There are no analytics or advertising cookies.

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

const terms = `
## Your account

Use your own email address and keep your password to yourself. If you think someone else knows it, reset it: this logs out every device.

## Learning here

Courses are for your personal study. Completing one shows your progress on this site. It is not an accredited certificate, and it does not guarantee a job.

Courses, events and jobs marked **Demo** are samples that show how the site works. Demo events and the cohorts of demo courses do not take place, and demo employers do not exist.

## Cohorts and assignments

An application to a cohort is a request: the teacher decides, and the number of places can be limited. Dates and schedules may change, and a cohort may be cancelled. We write to you when that happens.

Hand in only your own work, and name the sources you used. It stays yours. The teacher of the course and administrators read it.

## Events

Register only if you plan to come, and cancel if your plans change, so that someone else can take the seat. The time, place or an event itself may change. We write to people who registered when that happens.

## Jobs

The academy publishes jobs but is not the employer. It does not promise an answer, an interview or a job. Write only true information about yourself in an application.

## Aira, the AI mentor

Aira is a computer program that uses an AI model. Its answers can be wrong or out of date, and they are not medical, legal or financial advice. Check what matters before you act on it. The number of questions a day is limited.

## Community and The Reading Room

You are responsible for what you write, and it stays yours. You allow the academy to show it to other members.

- Be kind. Insults, threats and harassment are not allowed.
- Do not publish personal data, yours or anyone else's.
- No advertising, no requests for money, nothing illegal or dangerous.
- Do not copy long passages from books. Say it in your own words.

Report what breaks these rules. A moderator can hide a text from everyone.

## What we ask of you

- Do not try to open other people's accounts or data.
- Do not overload or disrupt the site.
- Do not publish course materials as your own.

## If you teach

Publish only materials you have the right to use. You stay the author of your texts and allow the academy to show them to students.

## Suspended accounts

An administrator can suspend an account that breaks these rules. A suspended account cannot sign in.

## Changes

The academy is still being built, so courses and features may change. If the rules change, this page will change too.
`;

const guides: Documents['guides'] = {
  '/career-center/resume': `
## Start with one job, not with your whole life

A resume answers one question: why should we talk with this person about this job? Read the description, mark the three or four things the employer needs most, and choose what you show from your own experience to match them.

## A simple order that works

1. **Name and contacts.** Your city is enough, a full address is not needed.
2. **Two sentences about you.** What you can do now and what you are looking for.
3. **Projects.** For a first job this section matters more than the next one.
4. **Experience.** Other work counts too: it shows how you handle people, deadlines and responsibility.
5. **Education and courses.**
6. **Skills.** Only those you are ready to talk about.

One page is enough.

## Describe results, not duties

- Weak: *Responsible for the spreadsheet of orders.*
- Stronger: *Rebuilt the spreadsheet of orders, so the weekly report takes ten minutes instead of two hours.*

If you do not have a number, describe what changed and for whom.

## If you have no experience in tech

Translate what you have. A teacher explains difficult things and works to a plan. A shop assistant listens and solves problems under pressure. Say it directly, and put a small project of your own next to it.

## Before you send it

- Ask someone to read it for one minute and tell you what they remember.
- Check names, dates and links.
- Save it as a PDF with your name in the file name.
- Never add a skill or a job that you did not have. It comes out in the first conversation.
`,
  '/career-center/portfolio': `
## Two finished projects are better than ten begun

A portfolio shows how you think. Small and finished beats large and abandoned, and your own idea beats a copy of a lesson.

## Where to find ideas

- Something that annoys you every week: a list, a timetable, a form.
- A task for someone you know: a menu, a price list, a page for a small group.
- Open data about your city and one question you would like to answer.
- An existing app that you would explain, test or redesign better.

## Tell the story of each project

1. **The problem.** Who had it, and how did you find out?
2. **Your part.** What did you do yourself, and what did others do?
3. **The decisions.** What did you try, and why did you choose this?
4. **The result.** A link, a picture or a number.
5. **What you would change.** This honest line often starts the best conversations.

## What it can look like

- **Development:** a working link and the code with a short description.
- **Design:** the way from the first sketch to the last version, not only the final picture.
- **Analytics:** a question, a chart and a conclusion in plain words.
- **Testing:** a plan of checks and two or three clear bug reports.
- **Content:** a text before and after your editing.

## Respect other people's data

Remove real names, emails and company secrets. If a project belongs to an employer, ask first.
`,
  '/career-center/interview': `
## What usually happens

There is often a short call about you and the job, then a conversation about skills, and sometimes a small task. Ask in advance who will be there, how long it takes and whether there is a task. These are normal questions.

## Prepare four stories

Think of four real situations and tell each in two minutes: what happened, what you did, how it ended and what you learned.

- You solved a difficult problem.
- You made a mistake and corrected it.
- You worked with someone who saw things differently.
- You learned something new quickly.

Most questions can be answered with one of them.

## When you do not know the answer

Say so, and think aloud: *I have not used this yet. I would start by checking...* For a first job, how you approach a problem matters more than knowing everything.

## Questions you can ask

- What would I do in the first month?
- Who would help me when I am stuck?
- How will we know that it is going well?
- What do people like about working here, and what is difficult?

## Questions you do not have to answer

Plans for children, marriage, religion and health are not about the job. You can answer calmly: *I would rather talk about how I can help with this work.* How they react tells you something about the company.

## Afterwards

Write down what you were asked while you remember it. If you receive a refusal, thank them and ask for one piece of advice. Not everybody answers, but some do.
`,
  '/career-center/internships': `
## Where to look

- The pages of companies you already know and like, usually under "Careers".
- Job sites, with words such as *intern*, *trainee* and *junior*.
- Universities, libraries, local tech communities and events.
- Your own acquaintances. Tell people what you are looking for, in one sentence.
- The list of positions in our [Career Center](/career-center?type=INTERNSHIP).

## Write to a company that has no vacancy

Keep it short and personal:

> Hello! I am learning data analytics and follow your articles about city transport. I made a small study of bus delays: (link). Do you take interns, or could I help with one small task? I have ten hours a week from March.

One honest sentence about why this company is worth more than a page of praise.

## Compare offers

- What will you learn, and who will teach you?
- How many hours, for how long, and is it paid?
- Is there a written agreement?
- What happens at the end?

## When to be careful

- You are asked to pay for an internship, training or equipment.
- You are asked for passport or bank details before an agreement.
- You are asked to do a large free task that looks like real work.
- Nobody can say who you would report to.

In such a case it is fine to say no.

## Keep a simple list

Company, date, contact, answer, next step. Write again after a week or two if there is no reply. Silence is common and says nothing about you.
`,
};

export const documents: Documents = { privacy, terms, guides };
