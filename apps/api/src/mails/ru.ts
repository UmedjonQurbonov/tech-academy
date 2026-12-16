import { dateFormatIn, formatMoment } from '@wta/shared';
import type { CohortMail, EventMail, MailTexts } from './index.ts';
import { lines, paragraphs } from './layout.ts';

const longDay = dateFormatIn('ru', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const plan = ({ startsOn, weeks, schedule }: CohortMail) =>
  lines(
    `Первый день: ${longDay(startsOn)}`,
    `Длительность: ${weeks} нед.`,
    schedule && `Встречи: ${schedule}`,
  );
const when = ({ startsAt, timeZone }: EventMail) =>
  `${formatMoment(startsAt, timeZone, 'ru')} (${timeZone})`;

export const ru: MailTexts = {
  passwordChanged: (link) => ({
    subject: 'Пароль в Women in Tech Academy изменён',
    text: paragraphs(
      'Пароль вашего аккаунта изменён, вход на других устройствах завершён.',
      `Если это были не вы, сразу придумайте новый пароль:\n${link}`,
    ),
  }),
  accountDeleted: () => ({
    subject: 'Аккаунт в Women in Tech Academy удалён',
    text: 'Ваш аккаунт и всё, что к нему относилось, удалены, как вы просили. Мы больше не будем вам писать.',
  }),
  passwordReset: (link, minutes) => ({
    subject: 'Сброс пароля в Women in Tech Academy',
    text: paragraphs(
      'Кто-то попросил сбросить пароль этого аккаунта.',
      `Чтобы выбрать новый пароль, откройте ссылку:\n${link}`,
      `Ссылка сработает один раз. Срок её действия в минутах: ${minutes}.`,
      'Если это были не вы, ничего не делайте. Пароль останется прежним.',
    ),
  }),
  cohortApproved: (cohort, link) => ({
    subject: `У вас есть место: ${cohort.course}`,
    text: paragraphs(
      `Вашу заявку в поток курса «${cohort.course}» одобрили.`,
      plan(cohort),
      'Уроки уже открыты. Ссылка на встречи появится на той же странице:',
      link,
    ),
  }),
  cohortDeclined: (cohort, link) => ({
    subject: `Ваша заявка: ${cohort.course}`,
    text: paragraphs(
      `Преподаватель не смог дать вам место в потоке курса «${cohort.course}», который начинается ${longDay(cohort.startsOn)}`,
      'Это ничего не говорит о ваших способностях. Вы можете пройти курс в своём темпе или подать заявку в другой поток:',
      link,
    ),
  }),
  cohortChanged: (cohort, replanned, link) => ({
    subject: `Изменения в вашем потоке: ${cohort.course}`,
    text: paragraphs(
      replanned
        ? `План вашего потока курса «${cohort.course}» изменился.`
        : `Ссылка на встречи вашего потока курса «${cohort.course}» изменилась.`,
      plan(cohort),
      'Подробности, а также возможность отказаться от места, есть на странице ваших курсов:',
      link,
    ),
  }),
  cohortCancelled: (cohort, link) => ({
    subject: `Ваш поток отменён: ${cohort.course}`,
    text: paragraphs(
      `Поток курса «${cohort.course}», назначенный на ${longDay(cohort.startsOn)}, не состоится.`,
      'Нам очень жаль. Если вы записаны на курс, его уроки останутся открытыми:',
      link,
    ),
  }),
  eventChanged: (event, link) => ({
    subject: `Изменения: ${event.title}`,
    text: paragraphs(
      `Время или место события «${event.title}» изменилось.`,
      `Когда: ${when(event)}`,
      `Где: ${event.isOnline ? 'онлайн, ссылка есть на странице события' : event.place}`,
      'Если вам это больше не подходит, отмените запись на странице события:',
      link,
    ),
  }),
  eventCancelled: (event, link) => ({
    subject: `Отменено: ${event.title}`,
    text: paragraphs(
      `Событие «${event.title}» не состоится.`,
      `Оно было назначено на это время: ${when(event)}.`,
      'Нам очень жаль. Вам ничего делать не нужно.',
      link,
    ),
  }),
  workAccepted: ({ lesson, course }, link) => ({
    subject: `Работа принята: ${lesson}`,
    text: paragraphs(
      `Вашу работу к уроку «${lesson}» курса «${course}» приняли.`,
      'Ответ преподавателя — рядом с заданием:',
      link,
    ),
  }),
  workReturned: ({ lesson, course }, link) => ({
    subject: `Ответ на вашу работу: ${lesson}`,
    text: paragraphs(
      `Преподаватель прочитал вашу работу к уроку «${lesson}» курса «${course}» и предлагает её доработать.`,
      'Ответ преподавателя — рядом с заданием:',
      link,
    ),
  }),
};
