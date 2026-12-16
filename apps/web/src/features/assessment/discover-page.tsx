import { ASSESSMENT_SECTIONS } from '@wta/shared';
import { Lines } from '../../components/shared/lines.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { RadarChart } from '../../components/shared/radar-chart.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import type { IconName } from '../../components/ui/icon.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { useSession } from '../auth/session.ts';
import { resultUrl, useAssessmentOverview } from './queries.ts';
import { radarAxes, sectionIcons } from './sections.ts';
import { publicPage } from '../../i18n/pages.ts';

const t = text.discover;

const facts: [IconName, string, string][] = [
  ['schedule', t.time, t.timeNote],
  ['grid_on', t.sections, t.sectionsNote],
  ['explore', t.matches, t.matchesNote],
];

const exampleShape = [86, 78, 91, 84, 82];

/** What the visitor did before. Guests start without an account. */
function useProgress() {
  const signedIn = Boolean(useSession().data?.user);
  const data = useAssessmentOverview(signedIn).data;
  if (!signedIn || !data) return { action: t.start };
  const latest = data.history[0];
  const unfinished = data.answeredCount > 0;
  return {
    action: unfinished ? t.resume : latest ? t.retake : t.start,
    latest,
    progress: unfinished
      ? text.assessment.answered(data.answeredCount, data.questionCount)
      : undefined,
  };
}

function Hero() {
  const { action, latest, progress } = useProgress();
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-[689fr_479fr]">
        <div>
          <p className="eyebrow mb-6">{t.eyebrow}</p>
          <h1 className="text-display">{t.title}</h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{t.lead}</p>
          <ul className="mt-10 grid gap-5 border-y border-line py-6 sm:grid-cols-3">
            {facts.map(([icon, title, note]) => (
              <li key={title} className="flex items-center gap-3">
                <Icon name={icon} className="size-6 text-primary" />
                <p className="text-sm font-semibold">
                  {title}
                  <span className="block text-xs font-normal text-muted">{note}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/discover/questions">
              {action}
              <Icon name="arrow_forward" className="size-4" />
            </ButtonLink>
            {latest ? (
              <ButtonLink to={resultUrl(latest.id)} variant="secondary">
                {t.latest}
              </ButtonLink>
            ) : (
              <ButtonLink to="/discover/example" variant="secondary">
                {t.example}
              </ButtonLink>
            )}
          </div>
          {progress && <p className="mt-4 text-sm text-muted">{progress}</p>}
        </div>
        <div className="on-dark rounded-panel border border-line-dark-strong bg-ink p-6 text-white sm:p-8">
          <p className="flex flex-wrap justify-between gap-2">
            <span className="text-xs font-semibold tracking-[1.2px] text-lilac-text uppercase">
              {t.receive}
            </span>
            <span className="mono text-lilac-text">{t.receiveNote}</span>
          </p>
          <RadarChart
            onDark
            label={t.receiveChart}
            axes={radarAxes.map((id, index) => ({
              label: t.modules[id].short,
              value: exampleShape[index] ?? 0,
            }))}
            className="mx-auto my-6 w-full max-w-sm"
          />
          <div className="border-t border-line-dark-strong pt-6">
            <h2 className="text-h4">{t.receiveTitle}</h2>
            <p className="mt-2 text-sm text-lilac-text">{t.receiveBody}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Structure() {
  return (
    <section className="container-page section-y">
      <p className="eyebrow mb-4">{t.structureEyebrow}</p>
      <h2 className="text-h2">
        <Lines>{t.structureTitle}</Lines>
      </h2>
      <p className="mt-5 max-w-2xl text-muted">{t.structureBody}</p>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ASSESSMENT_SECTIONS.map((id, index) => {
          const isInterests = id === 'interests';
          const { title, body } = t.modules[id];
          return (
            <li
              key={id}
              className={`rounded-card border border-line p-6 ${isInterests ? 'bg-lilac/45' : 'bg-white'}`}
            >
              <p className="flex items-center justify-between">
                <span className={`mono ${isInterests ? 'text-ink' : 'text-muted'}`}>
                  {isInterests ? t.section : t.module} 0{index + 1}
                </span>
                <Icon
                  name={sectionIcons[id]}
                  className={`size-6 ${isInterests ? 'text-ink' : 'text-primary'}`}
                />
              </p>
              <h3 className="mt-5 text-h4">{title}</h3>
              <p className={`mt-2 text-sm ${isInterests ? 'text-ink' : 'text-muted'}`}>{body}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-12 flex flex-col gap-6 rounded-card border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center">
        <Icon name="info" className="size-7 text-primary" />
        <div className="flex-1">
          <h3 className="font-sans font-semibold">{t.guideTitle}</h3>
          <p className="mt-1 max-w-3xl text-sm text-muted">{t.guideBody}</p>
        </div>
        <ButtonLink to="/discover/questions" className="self-start lg:self-auto">
          {useProgress().action}
          <Icon name="arrow_forward" className="size-4" />
        </ButtonLink>
      </div>

      <div className="mt-16 grid gap-x-8 gap-y-6 lg:grid-cols-[488fr_696fr]">
        <h2 className="text-h3">{t.methodTitle}</h2>
        <div>
          <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-primary">
            {t.method.map((step) => (
              <li key={step} className="pl-2">
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">
            {t.privacy} <TextLink to="/privacy">{text.footer.privacy}</TextLink>
          </p>
        </div>
      </div>
    </section>
  );
}

export function DiscoverPage() {
  return (
    <>
      <PageMeta {...publicPage('/discover')} />
      <Hero />
      <Structure />
    </>
  );
}
