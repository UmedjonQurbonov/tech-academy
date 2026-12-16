import type { Language } from './languages.ts';

const months = [
  'январ',
  'феврал',
  'март',
  'апрел',
  'май',
  'июн',
  'июл',
  'август',
  'сентябр',
  'октябр',
  'ноябр',
  'декабр',
];
/** As they stand in a date: "15 январи 2026". */
const monthsOfDate = [
  'январи',
  'феврали',
  'марти',
  'апрели',
  'майи',
  'июни',
  'июли',
  'августи',
  'сентябри',
  'октябри',
  'ноябри',
  'декабри',
];
const weekdays: Record<string, string> = {
  Monday: 'душанбе',
  Tuesday: 'сешанбе',
  Wednesday: 'чоршанбе',
  Thursday: 'панҷшанбе',
  Friday: 'ҷумъа',
  Saturday: 'шанбе',
  Sunday: 'якшанбе',
};

/** Chrome has no Tajik dates and would silently write them in the language of the browser. */
function formatTajik(date: Date, options: Intl.DateTimeFormatOptions): string {
  const numeric = { ...options, ...(options.month && { month: 'numeric' as const }) };
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = Object.fromEntries(
    new Intl.DateTimeFormat('en', { ...numeric, hourCycle: 'h23' })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  const index = Number(parts.month) - 1;
  const name = months[index];
  // With a year the name of the month takes an ending, also when it stands without a day.
  const month =
    options.month === 'short' ? name?.slice(0, 3) : parts.year ? monthsOfDate[index] : name;
  const day = [parts.day, parts.month && month, parts.year].filter(Boolean).join(' ');
  const time =
    parts.hour && [`${parts.hour}:${parts.minute}`, parts.timeZoneName].filter(Boolean).join(' ');
  return [parts.weekday && weekdays[parts.weekday], day, time].filter(Boolean).join(', ');
}

/** Writes dates in a language of the site. Name the parts you need, not a `dateStyle`. */
export function dateFormatIn(
  language: Language,
  options: Intl.DateTimeFormatOptions,
): (date: Date) => string {
  if (language === 'tg') return (date) => formatTajik(date, options);
  const format = new Intl.DateTimeFormat(language, options);
  return (date) => format.format(date);
}
