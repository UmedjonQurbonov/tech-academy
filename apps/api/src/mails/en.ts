import { dateFormatIn, formatMoment } from '@wta/shared';
import type { CohortMail, EventMail, MailTexts } from './index.ts';
import { lines, paragraphs } from './layout.ts';

const longDay = dateFormatIn('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const plan = ({ startsOn, weeks, schedule }: CohortMail) =>
  lines(
    `First day: ${longDay(startsOn)}`,
    `Length: ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`,
    schedule && `Meetings: ${schedule}`,
  );
const when = ({ startsAt, timeZone }: EventMail) =>
  `${formatMoment(startsAt, timeZone, 'en')} (${timeZone})`;

export const en: MailTexts = {
  passwordChanged: (link) => ({
    subject: 'Your Women in Tech Academy password was changed',
    text: paragraphs(
      'The password of your account was changed, and other devices were signed out.',
      `If this was not you, choose a new password at once:\n${link}`,
    ),
  }),
  accountDeleted: () => ({
    subject: 'Your Women in Tech Academy account is deleted',
    text: 'Your account and everything that belonged to it are deleted, as you asked. We will not write to you again.',
  }),
  passwordReset: (link, minutes) => ({
    subject: 'Reset your Women in Tech Academy password',
    text: paragraphs(
      'Someone asked to reset the password for this account.',
      `To choose a new password, open this link:\n${link}`,
      `The link works once and expires in ${minutes} minutes.`,
      'If this was not you, ignore this email. Your password stays the same.',
    ),
  }),
  cohortApproved: (cohort, link) => ({
    subject: `You have a place: ${cohort.course}`,
    text: paragraphs(
      `Your application to the cohort of "${cohort.course}" is approved.`,
      plan(cohort),
      'Your lessons are already open, and the meeting link appears on the same page:',
      link,
    ),
  }),
  cohortDeclined: (cohort, link) => ({
    subject: `Your application: ${cohort.course}`,
    text: paragraphs(
      `The teacher could not offer you a place in the cohort of "${cohort.course}" that starts on ${longDay(cohort.startsOn)}.`,
      'This says nothing about your abilities. You can take the course at your own pace or apply to another cohort:',
      link,
    ),
  }),
  cohortChanged: (cohort, replanned, link) => ({
    subject: `Changed: your cohort of ${cohort.course}`,
    text: paragraphs(
      replanned
        ? `The plan of your cohort of "${cohort.course}" has changed.`
        : `The meeting link of your cohort of "${cohort.course}" has changed.`,
      plan(cohort),
      'You can see the details, or give up your place, on the page with your courses:',
      link,
    ),
  }),
  cohortCancelled: (cohort, link) => ({
    subject: `Cancelled: your cohort of ${cohort.course}`,
    text: paragraphs(
      `The cohort of "${cohort.course}" that was planned for ${longDay(cohort.startsOn)} will not take place.`,
      'We are sorry. If you are enrolled in the course, its lessons stay open to you:',
      link,
    ),
  }),
  eventChanged: (event, link) => ({
    subject: `Changed: ${event.title}`,
    text: paragraphs(
      `The time or place of "${event.title}" has changed.`,
      `When: ${when(event)}`,
      `Where: ${event.isOnline ? 'online, the link is on the event page' : event.place}`,
      'If it no longer suits you, cancel your registration on the event page:',
      link,
    ),
  }),
  eventCancelled: (event, link) => ({
    subject: `Cancelled: ${event.title}`,
    text: paragraphs(
      `"${event.title}" will not take place.`,
      `It was planned for ${when(event)}.`,
      'We are sorry. You do not need to do anything.',
      link,
    ),
  }),
  workAccepted: ({ lesson, course }, link) => ({
    subject: `Accepted: ${lesson}`,
    text: paragraphs(
      `Your work for "${lesson}" in "${course}" is accepted.`,
      'Read the answer next to the task:',
      link,
    ),
  }),
  workReturned: ({ lesson, course }, link) => ({
    subject: `An answer to your work: ${lesson}`,
    text: paragraphs(
      `Your teacher has read your work for "${lesson}" in "${course}" and suggests some changes.`,
      'Read the answer next to the task:',
      link,
    ),
  }),
};
