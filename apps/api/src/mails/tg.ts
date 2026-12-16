import { dateFormatIn, formatMoment } from '@wta/shared';
import type { CohortMail, EventMail, MailTexts } from './index.ts';
import { lines, paragraphs } from './layout.ts';

const longDay = dateFormatIn('tg', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const plan = ({ startsOn, weeks, schedule }: CohortMail) =>
  lines(
    `Рӯзи аввал: ${longDay(startsOn)}`,
    `Давомнокӣ: ${weeks} ҳафта`,
    schedule && `Вохӯриҳо: ${schedule}`,
  );
const when = ({ startsAt, timeZone }: EventMail) =>
  `${formatMoment(startsAt, timeZone, 'tg')} (${timeZone})`;

/** A draft: it still needs a native speaker's review (docs/roadmap.md). */
export const tg: MailTexts = {
  passwordChanged: (link) => ({
    subject: 'Рамзи шумо дар Women in Tech Academy иваз шуд',
    text: paragraphs(
      'Рамзи ҳисоби шумо иваз шуд ва даромад дар дастгоҳҳои дигар қатъ гардид.',
      `Агар ин шумо набошед, дарҳол рамзи нав интихоб кунед:\n${link}`,
    ),
  }),
  accountDeleted: () => ({
    subject: 'Ҳисоби шумо дар Women in Tech Academy нест карда шуд',
    text: 'Ҳисоби шумо ва ҳар чизе, ки ба он тааллуқ дошт, бо хоҳиши шумо нест карда шуд. Мо дигар ба шумо наменависем.',
  }),
  passwordReset: (link, minutes) => ({
    subject: 'Барқарор кардани рамз дар Women in Tech Academy',
    text: paragraphs(
      'Касе хоҳиш кард, ки рамзи ин ҳисоб барқарор карда шавад.',
      `Барои интихоби рамзи нав ин пайвандро кушоед:\n${link}`,
      `Пайванд як бор кор мекунад ва баъди ${minutes} дақиқа аз кор мемонад.`,
      'Агар ин шумо набошед, ҳеҷ кор накунед. Рамз ҳамон мемонад.',
    ),
  }),
  cohortApproved: (cohort, link) => ({
    subject: `Шумо ҷой доред: ${cohort.course}`,
    text: paragraphs(
      `Аризаи шумо ба гурӯҳи курси «${cohort.course}» қабул шуд.`,
      plan(cohort),
      'Дарсҳо аллакай кушодаанд. Пайванди вохӯриҳо дар ҳамон саҳифа пайдо мешавад:',
      link,
    ),
  }),
  cohortDeclined: (cohort, link) => ({
    subject: `Аризаи шумо: ${cohort.course}`,
    text: paragraphs(
      `Омӯзгор натавонист ба шумо дар гурӯҳи курси «${cohort.course}», ки ${longDay(cohort.startsOn)} оғоз меёбад, ҷой диҳад.`,
      'Ин дар бораи қобилияти шумо чизе намегӯяд. Шумо метавонед курсро бо суръати худ гузаред ё ба гурӯҳи дигар ариза диҳед:',
      link,
    ),
  }),
  cohortChanged: (cohort, replanned, link) => ({
    subject: `Тағйирот дар гурӯҳи шумо: ${cohort.course}`,
    text: paragraphs(
      replanned
        ? `Нақшаи гурӯҳи шумо дар курси «${cohort.course}» тағйир ёфт.`
        : `Пайванди вохӯриҳои гурӯҳи шумо дар курси «${cohort.course}» тағйир ёфт.`,
      plan(cohort),
      'Тафсилот ва имкони даст кашидан аз ҷой дар саҳифаи курсҳои шумост:',
      link,
    ),
  }),
  cohortCancelled: (cohort, link) => ({
    subject: `Гурӯҳи шумо бекор шуд: ${cohort.course}`,
    text: paragraphs(
      `Гурӯҳи курси «${cohort.course}», ки барои ${longDay(cohort.startsOn)} таъин шуда буд, баргузор намешавад.`,
      'Мо хеле афсӯс мехӯрем. Агар шумо ба курс навишта шуда бошед, дарсҳои он кушода мемонанд:',
      link,
    ),
  }),
  eventChanged: (event, link) => ({
    subject: `Тағйирот: ${event.title}`,
    text: paragraphs(
      `Вақт ё ҷойи чорабинии «${event.title}» тағйир ёфт.`,
      `Кай: ${when(event)}`,
      `Дар куҷо: ${event.isOnline ? 'онлайн, пайванд дар саҳифаи чорабинӣ аст' : event.place}`,
      'Агар ин ба шумо дигар мувофиқ набошад, сабтро дар саҳифаи чорабинӣ бекор кунед:',
      link,
    ),
  }),
  eventCancelled: (event, link) => ({
    subject: `Бекор шуд: ${event.title}`,
    text: paragraphs(
      `Чорабинии «${event.title}» баргузор намешавад.`,
      `Он барои ин вақт таъин шуда буд: ${when(event)}.`,
      'Мо хеле афсӯс мехӯрем. Ба шумо ҳеҷ кор кардан лозим нест.',
      link,
    ),
  }),
  workAccepted: ({ lesson, course }, link) => ({
    subject: `Кор қабул шуд: ${lesson}`,
    text: paragraphs(
      `Кори шумо ба дарси «${lesson}» дар курси «${course}» қабул шуд.`,
      'Ҷавоби омӯзгор дар назди супориш аст:',
      link,
    ),
  }),
  workReturned: ({ lesson, course }, link) => ({
    subject: `Ҷавоб ба кори шумо: ${lesson}`,
    text: paragraphs(
      `Омӯзгор кори шуморо ба дарси «${lesson}» дар курси «${course}» хонд ва пешниҳод мекунад, ки он ислоҳ шавад.`,
      'Ҷавоби омӯзгор дар назди супориш аст:',
      link,
    ),
  }),
};
