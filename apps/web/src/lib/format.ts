const date = new Intl.DateTimeFormat('en', { dateStyle: 'long' });

export const formatDate = (iso: string) => date.format(new Date(iso));

const day = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

/** For a calendar day such as "2026-03-29", which is the same everywhere. */
export const formatDay = (value: string) => day.format(new Date(value));

const shortDay = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

/** The same, where there is little room: "Mar 29, 2026". */
export const formatShortDay = (value: string) => shortDay.format(new Date(value));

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
