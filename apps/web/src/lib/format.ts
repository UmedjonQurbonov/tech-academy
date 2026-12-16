const date = new Intl.DateTimeFormat('en', { dateStyle: 'long' });

export const formatDate = (iso: string) => date.format(new Date(iso));

const day = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

/** For a calendar day such as "2026-03-29", which is the same everywhere. */
export const formatDay = (value: string) => day.format(new Date(value));

const shortDay = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

/** The same, where there is little room: "Mar 29, 2026". */
export const formatShortDay = (value: string) => shortDay.format(new Date(value));

const monthName = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });

/** "2026-12" -> "Dec" */
export const formatMonth = (month: string) => monthName.format(new Date(month));

const number = new Intl.NumberFormat('en');

/** "3,842" */
export const formatCount = (value: number) => number.format(value);

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "2 hours ago", "yesterday", and the date of anything older than a week. */
export function formatAgo(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return ago.format(0, 'second');
  if (minutes < 60) return ago.format(-minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return ago.format(-hours, 'hour');
  const days = Math.floor(hours / 24);
  return days <= 7 ? ago.format(-days, 'day') : formatDate(iso);
}

/** "ON_SITE" -> "On site": the names of roles, levels, types and statuses read well as they are. */
export const formatEnum = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replaceAll('_', ' ');

/** Options of a select field for a list of such names. */
export const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: formatEnum(value) }));

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} h`, (rest > 0 || hours === 0) && `${rest} min`]
    .filter(Boolean)
    .join(' ');
}

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
