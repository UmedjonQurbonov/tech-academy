import type { EventCard } from '@wta/shared';
import { toWallTime } from '@wta/shared';
import { commonText, text } from '../../i18n/index.ts';
import { dateFormat } from '../../i18n/dates.ts';

type Times = Pick<EventCard, 'startsAt' | 'endsAt' | 'timeZone'>;

const ownTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const format = (iso: string, timeZone: string, options: Intl.DateTimeFormatOptions) =>
  dateFormat({ timeZone, hourCycle: 'h23', ...options })(new Date(iso));

const day = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } as const;
const clock = { hour: '2-digit', minute: '2-digit' } as const;

/** "Thursday, January 15, 2026, 18:00 to 19:00", with both days if it ends on another one. */
function formatRange({ startsAt, endsAt }: Times, timeZone: string) {
  const firstDay = format(startsAt, timeZone, day);
  const lastDay = format(endsAt, timeZone, day);
  const end = format(endsAt, timeZone, clock);
  return text.events.range(
    `${firstDay}, ${format(startsAt, timeZone, clock)}`,
    lastDay === firstDay ? end : `${lastDay}, ${end}`,
  );
}

const cityOf = (timeZone: string) => (timeZone.split('/').at(-1) ?? timeZone).replaceAll('_', ' ');

const isElsewhere = ({ startsAt, timeZone }: Times) =>
  toWallTime(startsAt, timeZone) !== toWallTime(startsAt, ownTimeZone);

/** The time where the event was planned, and the visitor's own time when it differs. */
export function EventTime({ event }: { event: Times }) {
  return (
    <>
      <span className="block">
        {formatRange(event, event.timeZone)} ({commonText().cityTime(cityOf(event.timeZone))})
      </span>
      {isElsewhere(event) && (
        <span className="mt-1 block text-sm text-muted">
          {text.events.yourZone}: {formatRange(event, ownTimeZone)}
        </span>
      )}
    </>
  );
}

/** For tables: "15 Jan 2026, 18:00 (Dushanbe time)". */
export const formatStart = ({ startsAt, timeZone }: Omit<Times, 'endsAt'>) =>
  `${format(startsAt, timeZone, { day: 'numeric', month: 'short', year: 'numeric', ...clock })} (${commonText().cityTime(cityOf(timeZone))})`;

/** The start on a card: "DEC 19 • 16:00", the place it counts for, and the visitor's own time. */
export function EventStart({ event }: { event: Times }) {
  const start = (timeZone: string) =>
    `${format(event.startsAt, timeZone, { month: 'short', day: '2-digit' })} • ${format(event.startsAt, timeZone, clock)}`;
  return (
    <p>
      <span className="mono block text-primary">
        <span className="uppercase">{start(event.timeZone)}</span> (
        {commonText().cityTime(cityOf(event.timeZone))})
      </span>
      {isElsewhere(event) && (
        <span className="mt-1 block text-xs text-muted">
          {text.events.yourTime}: {start(ownTimeZone)}
        </span>
      )}
    </p>
  );
}
