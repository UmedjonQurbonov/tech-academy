import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { resultUrl, useAssessmentOverview } from './queries.ts';
import { text, translate } from '../../i18n/index.ts';

const t = text.assessment.card;

/** The assessment on the dashboard: the latest recommendations, or an invitation. */
export function PathsSummary() {
  return (
    <Card aria-labelledby="paths-heading">
      <h2 id="paths-heading" className="mb-4 text-h4">
        {t.title}
      </h2>
      <QueryView query={useAssessmentOverview()} lines={3}>
        {({ history: [latest], answeredCount, questionCount }) => {
          if (latest) {
            return (
              <>
                <ol className="divide-y divide-line">
                  {latest.paths.map((path) => (
                    <li
                      key={path.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0"
                    >
                      <TextLink to={`/paths/${path.slug}`}>{translate(path.title)}</TextLink>
                      {path.match !== undefined && (
                        <span className="mono text-muted">{t.match(path.match)}</span>
                      )}
                    </li>
                  ))}
                </ol>
                <ButtonLink to={resultUrl(latest.id)} variant="secondary" className="mt-3">
                  {t.open}
                </ButtonLink>
              </>
            );
          }
          const unfinished = answeredCount > 0;
          return (
            <>
              <p className="mb-6 text-muted">
                {unfinished ? text.assessment.answered(answeredCount, questionCount) : t.invite}
              </p>
              <ButtonLink to={unfinished ? '/discover/questions' : '/discover'} variant="secondary">
                {unfinished ? t.resume : t.start}
              </ButtonLink>
            </>
          );
        }}
      </QueryView>
    </Card>
  );
}
