import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { resultUrl, useAssessmentOverview } from './queries.ts';

/** The assessment on the dashboard: the latest recommendations, or an invitation. */
export function PathsSummary() {
  return (
    <Card aria-labelledby="paths-heading">
      <h2 id="paths-heading" className="mb-4 text-h4">
        Career Matches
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
                      <TextLink to={`/paths/${path.slug}`}>{path.title}</TextLink>
                      {path.match !== undefined && (
                        <span className="mono text-muted">{path.match}% match</span>
                      )}
                    </li>
                  ))}
                </ol>
                <ButtonLink to={resultUrl(latest.id)} variant="secondary" className="mt-3">
                  See your result
                </ButtonLink>
              </>
            );
          }
          const unfinished = answeredCount > 0;
          return (
            <>
              <p className="mb-6 text-muted">
                {unfinished
                  ? `You have answered ${answeredCount} of ${questionCount} questions.`
                  : 'Twenty short questions show where your strengths are useful.'}
              </p>
              <ButtonLink to={unfinished ? '/discover/questions' : '/discover'} variant="secondary">
                {unfinished ? 'Continue the questions' : 'Discover your strengths'}
              </ButtonLink>
            </>
          );
        }}
      </QueryView>
    </Card>
  );
}
