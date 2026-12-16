import { dateFormat, formatPast } from '../i18n/dates.ts';
import type { Forms } from '../i18n/forms.ts';
import { commonText, inEnglish, language, text } from '../i18n/index.ts';

const long = { day: 'numeric', month: 'long', year: 'numeric' } as const;

const date = dateFormat(long);

export const formatDate = (iso: string) => date(new Date(iso));

const day = dateFormat({ ...long, timeZone: 'UTC' });

/** For a calendar day such as "2026-03-29", which is the same everywhere. */
export const formatDay = (value: string) => day(new Date(value));

const shortDay = dateFormat({ ...long, month: 'short', timeZone: 'UTC' });

/** The same, where there is little room: "Mar 29, 2026". */
export const formatShortDay = (value: string) => shortDay(new Date(value));

const monthName = dateFormat({ month: 'short', timeZone: 'UTC' });

/** "2026-12" -> "Dec" */
export const formatMonth = (month: string) => monthName(new Date(month));

const monthOfYear = dateFormat({ month: 'long', year: 'numeric' });

/** "March 2026" */
export const formatMonthOfYear = (moment: Date) => monthOfYear(moment);

const number = new Intl.NumberFormat('en');

/** "3,842" on staff pages. */
export const formatCount = (value: number) => number.format(value);

/** "2 hours ago", "yesterday", and the date of anything older than a week. */
export function formatAgo(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 60) return formatPast(minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return formatPast(hours, 'hour');
  const days = Math.floor(hours / 24);
  return days <= 7 ? formatPast(days, 'day') : formatDate(iso);
}

/** "ON_SITE" -> "On site": the names of roles, levels, types and statuses read well as they are. */
export const formatEnum = (value: string) =>
  (!inEnglish() && text.enums[value]) ||
  value.charAt(0) + value.slice(1).toLowerCase().replaceAll('_', ' ');

/** Options of a select field for a list of such names. */
export const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: formatEnum(value) }));

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const units = commonText();
  return [hours > 0 && units.hours(hours), (rest > 0 || hours === 0) && units.minutes(rest)]
    .filter(Boolean)
    .join(' ');
}

// The Tajik forms are all the same, so it does not matter that Chrome has no rules for them.
const rules = new Intl.PluralRules(language === 'ru' ? 'ru' : 'en');

/** "5 lessons", with a noun from `text.common.units`. */
export const countOf = (count: number, forms: Forms) =>
  `${count} ${forms[rules.select(count) as keyof Forms] ?? forms.other}`;

/** For staff pages, which are in English. */
export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
