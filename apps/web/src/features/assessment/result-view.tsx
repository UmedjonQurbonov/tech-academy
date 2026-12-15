import type { AssessmentResult, AssessmentScore, RecommendedPath } from '@wta/shared';
import type { ReactNode } from 'react';
import { Lines } from '../../components/shared/lines.tsx';
import { RadarChart } from '../../components/shared/radar-chart.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { pathIcon } from '../paths/path-icons.ts';
import { radarAxes } from './sections.ts';

const t = text.result;
/** From here on a score stands out, and a match is called strong. */
const HIGH_SCORE = 60;
const STRONG_MATCH = 70;

const strongest = <T extends AssessmentScore>(scores: T[]) =>
  [...scores].sort((a, b) => b.score - a.score).filter((item) => item.score >= HIGH_SCORE);

/** One sentence about the whole result. Nothing for results without scores. */
function summarize({ dimensions, interests, paths }: AssessmentResult): string | undefined {
  if (dimensions.length === 0) return undefined;
  const titles = paths.map((path) => path.title);
  const directions = [titles.slice(0, -1).join(', '), ...titles.slice(-1)]
    .filter(Boolean)
    .join(' and ');
  const standOut = strongest(dimensions)
    .slice(0, 2)
    .map((item) => item.title);
  const interest = strongest(interests)[0]?.title.replace('Interest', 'an interest');
  const qualities = interest ? [...standOut, interest] : standOut;
  if (qualities.length === 0) {
    return `Your answers do not lean strongly in one direction, which leaves every path open. The closest ones are ${directions}.`;
  }
  const last = qualities.pop() ?? '';
  const list = qualities.length > 0 ? `${qualities.join(', ')} and ${last}` : last;
  return `What stands out in your answers: ${list}. You could use this every day in ${directions}.`;
}

function Bar({ value, dark }: { value: number; dark?: boolean }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-sand" aria-hidden>
      <div
        className={`h-full rounded-full ${dark ? 'bg-ink' : 'bg-primary'}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function Scores({ dimensions, interests }: Pick<AssessmentResult, 'dimensions' | 'interests'>) {
  const sorted = [...dimensions].sort((a, b) => b.score - a.score);
  const axes = radarAxes.map((id) => ({
    label: text.discover.modules[id].short,
    value: dimensions.find((item) => item.id === id)?.score ?? 0,
  }));
  return (
    <section className="container-page grid gap-x-8 gap-y-12 pt-16 lg:grid-cols-[488fr_696fr] print:grid-cols-[2fr_3fr] print:gap-6 print:pt-2">
      <div className="self-start rounded-panel border border-line bg-white p-6 sm:p-8 print:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-h4">{t.radarTitle}</h2>
          <span className="mono text-muted">{t.radarNote}</span>
        </div>
        <RadarChart
          label={t.radarTitle}
          axes={axes}
          showValues
          className="mx-auto my-4 w-full max-w-md print:max-w-72"
        />
        <h3 className="border-t border-line pt-6 font-sans font-semibold">{t.interestsTitle}</h3>
        <ul className="mt-4 space-y-4">
          {interests.map(({ id, title, score }) => (
            <li key={id}>
              <p className="mb-1.5 flex justify-between gap-3 text-sm">
                {title}
                <span className="mono text-muted">{score}</span>
              </p>
              <Bar value={score} />
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow mb-3">{t.breakdownEyebrow}</p>
        <h2 className="text-h3">{t.breakdownTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm text-muted">{t.breakdownNote}</p>
        <ul className="mt-6 space-y-4 print:mt-3 print:space-y-2">
          {sorted.map(({ id, title, text: description, score }, index) => (
            <li
              key={id}
              className="break-inside-avoid rounded-card border border-line bg-white p-5 sm:px-6 print:p-3"
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-sans font-semibold">{title}</h3>
                <span className="mono text-primary">{score} / 100</span>
              </div>
              <Bar value={score} dark={index === 0} />
              <p className="mt-3 text-sm text-muted">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Results of the first version of the questions counted choices and had no common scales. */
function EarlierStrengths({ strengths }: Pick<AssessmentResult, 'strengths'>) {
  return (
    <section className="container-page grid gap-x-8 gap-y-8 pt-16 lg:grid-cols-[488fr_696fr]">
      <div>
        <h2 className="text-h3">{t.earlierTitle}</h2>
        <p className="mt-3 max-w-md text-sm text-muted">{t.earlierNote}</p>
      </div>
      <ul className="divide-y divide-line rounded-card border border-line bg-white px-6">
        {strengths.map(({ title, picks, chances }) => (
          <li key={title} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
            <span className="font-semibold">{title}</span>
            <span className="text-sm text-muted">
              Chosen {picks} out of {chances} times
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PathCard({ path, isFirst }: { path: RecommendedPath; isFirst: boolean }) {
  const { slug, title, match, reasons, steps, course } = path;
  const label = isFirst
    ? t.topMatch
    : match !== undefined && match >= STRONG_MATCH
      ? t.strongMatch
      : t.match;
  return (
    <li
      className={`flex break-inside-avoid flex-col rounded-card border bg-white p-6 print:p-4 ${isFirst ? 'border-primary' : 'border-line'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <Badge tone={isFirst ? 'dark' : 'neutral'}>
          {label}
          {match !== undefined && ` • ${match}%`}
        </Badge>
        <Icon name={pathIcon(slug)} className="size-6 text-primary" />
      </div>
      <h3 className="mt-5 text-h4">{title}</h3>
      <ul className="mt-3 mb-6 space-y-3 text-sm text-muted">
        {reasons.map((reason) => (
          <li key={reason.title}>
            <span className="font-semibold text-ink">{reason.title}.</span> {reason.text}
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <h4 className="eyebrow border-t border-line pt-5">{t.learningPath}</h4>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-5 border-t border-line pt-5 text-sm">
          {course ? (
            <>
              {t.course}: <TextLink to={`/courses/${course.slug}`}>{course.title}</TextLink>{' '}
              {course.isDemo && <Badge tone="dark">Demo</Badge>}
            </>
          ) : (
            <span className="text-muted">{t.noCourse}</span>
          )}
        </p>
        <ButtonLink
          to={`/paths/${slug}`}
          variant={isFirst ? 'primary' : 'secondary'}
          className="mt-5 w-full print:hidden"
        >
          {t.explore} {title}
          <Icon name="arrow_forward" className="size-4" />
        </ButtonLink>
      </div>
    </li>
  );
}

interface ResultViewProps {
  result: AssessmentResult;
  badge?: string;
  /** Two lines, without the full stop. */
  title?: string;
  /** Replaces the summary of the answers. */
  lead?: string;
  note?: string;
  /** Buttons next to the one that prints the page. */
  actions?: ReactNode;
  /** The next step, which differs for guests and for signed-in students. */
  children: ReactNode;
}

export function ResultView({
  result,
  badge = t.badge,
  title = t.title,
  lead = summarize(result),
  note,
  actions,
  children,
}: ResultViewProps) {
  const { dimensions, interests, strengths, paths } = result;
  return (
    <>
      <section className="on-dark bg-ink text-white print:bg-white print:text-ink">
        <div className="container-page flex flex-col justify-between gap-8 py-16 lg:flex-row lg:items-end print:py-4">
          <div className="max-w-3xl">
            <Badge tone="onDark">{badge}</Badge>
            <h1 className="mt-5 text-h1 wrap-anywhere">
              <Lines>{`${title}.`}</Lines>
            </h1>
            {lead && <p className="mt-5 text-lilac-text print:text-ink">{lead}</p>}
            {note && <p className="mt-3 text-sm text-lilac-text print:text-ink">{note}</p>}
          </div>
          <div className="flex shrink-0 flex-wrap gap-3 print:hidden">
            {actions}
            <Button variant="light" onClick={() => window.print()}>
              <Icon name="print" className="size-4" />
              {t.print}
            </Button>
          </div>
        </div>
      </section>

      {dimensions.length > 0 ? (
        <Scores dimensions={dimensions} interests={interests} />
      ) : (
        <EarlierStrengths strengths={strengths} />
      )}

      <section className="container-page py-16 print:py-6">
        <p className="eyebrow mb-4">{t.pathsEyebrow}</p>
        <h2 className="text-h2">{t.pathsTitle}</h2>
        {dimensions.length > 0 && (
          <p className="mt-4 max-w-2xl text-sm text-muted">{t.matchNote}</p>
        )}
        <ol className="mt-8 grid gap-6 lg:grid-cols-3 print:mt-4 print:grid-cols-3 print:gap-3">
          {paths.map((path, index) => (
            <PathCard key={path.slug} path={path} isFirst={index === 0} />
          ))}
        </ol>
        <div className="mt-12 rounded-panel bg-lilac/45 p-6 sm:p-8 print:hidden">{children}</div>
        <p className="mt-6 text-sm text-muted">{t.disclaimer}</p>
      </section>
    </>
  );
}
