import { LegalPage } from './legal-page.tsx';

const text = `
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

export const TermsPage = () => <LegalPage path="/terms" text={text} />;
