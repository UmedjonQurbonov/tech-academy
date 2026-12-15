import type { CohortCard, MyCohort } from '@wta/shared';
import { text } from '../../i18n/index.ts';
import { formatEnum, formatShortDay, plural } from '../../lib/format.ts';

const t = text.course.cohort;

/** When a cohort runs, in which language and when it meets. */
export function CohortFacts({ cohort }: { cohort: CohortCard | MyCohort }) {
  const { startsOn, endsOn, weeks, weeklyHours, language, schedule } = cohort;
  const facts = [
    [t.starts, formatShortDay(startsOn)],
    [
      t.length,
      `${plural(weeks, 'week')}, ${plural(weeklyHours, 'hour')} ${text.course.hoursPerWeek}, until ${formatShortDay(endsOn)}`,
    ],
    [t.language, formatEnum(language)],
    [t.meetings, schedule],
    [t.seats, 'seatsLeft' in cohort && cohort.seatsLeft !== null && String(cohort.seatsLeft)],
  ] as const;
  return (
    <dl className="space-y-2.5 text-sm">
      {facts.map(
        ([name, value]) =>
          value && (
            <div key={name} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted">{name}</dt>
              <dd className="text-right font-semibold wrap-anywhere">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
