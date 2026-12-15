const date = new Intl.DateTimeFormat('en', { dateStyle: 'long' });

export const formatDate = (iso: string) => date.format(new Date(iso));

/** "BEGINNER" -> "Beginner": the names of roles, levels, formats and statuses read well as they are. */
export const formatEnum = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} h`, (rest > 0 || hours === 0) && `${rest} min`]
    .filter(Boolean)
    .join(' ');
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
