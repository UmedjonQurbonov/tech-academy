import { dateFormatIn } from './dates.ts';
import type { Language } from './languages.ts';

/**
 * Events are stored as exact moments, but people plan them on a wall clock: "18:00 in Dushanbe".
 * These helpers translate between the two. A wall time looks like an <input type="datetime-local">
 * value: "2026-03-29T18:00".
 */
export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function toWallTime(moment: Date | string, timeZone: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(new Date(moment))
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/**
 * The moment when clocks in `timeZone` show `wallTime`, or undefined if they never do: the text is
 * not a date, or the hour is skipped when daylight saving time begins. An hour that happens twice
 * in autumn means its first occurrence.
 */
export function fromWallTime(wallTime: string, timeZone: string): Date | undefined {
  const asUtc = Date.parse(`${wallTime}Z`);
  if (Number.isNaN(asUtc)) return undefined;
  // Offsets change at most once within a day, so one of the two around this moment is right.
  const candidates = [-1, 1].map((days) => {
    const near = asUtc + days * 86_400_000;
    const offset = Date.parse(`${toWallTime(new Date(near), timeZone)}Z`) - near;
    return asUtc - Math.round(offset / 60_000) * 60_000;
  });
  const match = candidates
    .sort((a, b) => a - b)
    .find((time) => toWallTime(new Date(time), timeZone) === wallTime);
  return match === undefined ? undefined : new Date(match);
}

/** "Thursday, January 15, 2026 at 18:00 GMT+5": the offset leaves no doubt about the zone. */
export const formatMoment = (
  moment: Date | string,
  timeZone: string,
  language: Language = 'en',
): string =>
  dateFormatIn(language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
    timeZone,
  })(new Date(moment));
