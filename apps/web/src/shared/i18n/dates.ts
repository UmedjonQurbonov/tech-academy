import { dateFormatIn } from '@wta/shared';
import { inEnglish, language } from './translate.ts';

/** Writes dates in the language of the page. Name the parts you need, not a `dateStyle`. */
export function dateFormat(options: Intl.DateTimeFormatOptions): (date: Date) => string {
  const english = dateFormatIn('en', options);
  const own = dateFormatIn(language, options);
  return (date) => (inEnglish() ? english(date) : own(date));
}

type Unit = 'minute' | 'hour' | 'day';
const units: Record<Unit, string> = { minute: 'дақиқа', hour: 'соат', day: 'рӯз' };

/** "2 hours ago", "yesterday", "now" */
export function formatPast(count: number, unit: Unit): string {
  const own = inEnglish() ? 'en' : language;
  // Chrome has no Tajik here either.
  if (own !== 'tg') {
    const relative = new Intl.RelativeTimeFormat(own, { numeric: 'auto' });
    return count === 0 ? relative.format(0, 'second') : relative.format(-count, unit);
  }
  if (count === 0) return 'ҳозир';
  return count === 1 && unit === 'day' ? 'дирӯз' : `${count} ${units[unit]} пеш`;
}
