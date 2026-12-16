import type { Language } from '@wta/shared';
import type { Mail } from '../lib/mailer.ts';
import { en } from './en.ts';
import { ru } from './ru.ts';
import { tg } from './tg.ts';

export interface CohortMail {
  course: string;
  startsOn: Date;
  weeks: number;
  schedule: string;
}

export interface EventMail {
  title: string;
  startsAt: Date;
  timeZone: string;
  isOnline: boolean;
  place: string;
}

export interface WorkMail {
  lesson: string;
  course: string;
}

type Text = Omit<Mail, 'to'>;

/** Every email the academy sends. The links are complete addresses. */
export interface MailTexts {
  passwordChanged: (link: string) => Text;
  accountDeleted: () => Text;
  passwordReset: (link: string, minutes: number) => Text;
  cohortApproved: (cohort: CohortMail, link: string) => Text;
  cohortDeclined: (cohort: CohortMail, link: string) => Text;
  /** `replanned` is false when only the meeting link is new. */
  cohortChanged: (cohort: CohortMail, replanned: boolean, link: string) => Text;
  cohortCancelled: (cohort: CohortMail, link: string) => Text;
  eventChanged: (event: EventMail, link: string) => Text;
  eventCancelled: (event: EventMail, link: string) => Text;
  workAccepted: (work: WorkMail, link: string) => Text;
  workReturned: (work: WorkMail, link: string) => Text;
}

/** In the language a person chose on the site, see `User.language`. */
export const mailTexts: Record<Language, MailTexts> = { en, ru, tg };
