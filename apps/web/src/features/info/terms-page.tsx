import { LegalPage } from './legal-page.tsx';

const text = `
## Your account

Use your own email address and keep your password to yourself. If you think someone else knows it, reset it: this logs out every device.

## Learning here

Courses are for your personal study. Completing one shows your progress on this site. It is not an accredited certificate, and it does not guarantee a job.

Courses marked **Demo** are samples that show how the site works.

## What we ask of you

- Do not try to open other people's accounts or data.
- Do not overload or disrupt the site.
- Do not publish course materials as your own.

## If you teach

Publish only materials you have the right to use. You stay the author of your texts and allow the academy to show them to students.

## Suspended accounts

An administrator can suspend an account that breaks these rules. A suspended account cannot log in.

## Changes

The academy is still being built, so courses and features may change. If the rules change, this page will change too.
`;

export const TermsPage = () => <LegalPage path="/terms" text={text} />;
