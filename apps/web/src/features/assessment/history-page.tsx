import type { AssessmentOverview } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDate } from '../../lib/format.ts';
import { resultUrl, useAssessmentOverview } from './queries.ts';

function History({
  data: { history, answeredCount, questionCount },
}: {
  data: AssessmentOverview;
}) {
  const unfinished = answeredCount > 0;
  const progress = `You have answered ${answeredCount} of ${questionCount} questions.`;
  if (history.length === 0) {
    return (
      <EmptyState title="No results yet">
        <p>
          {unfinished
            ? progress
            : 'Twenty short questions show your strengths and the career paths where they are useful.'}
        </p>
        <ButtonLink to="/discover/questions">{unfinished ? 'Continue' : 'Start'}</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <>
      <ul className="divide-y divide-line rounded-card border border-line bg-white px-6 sm:px-8">
        {history.map(({ id, completedAt, paths }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6">
            <div className="min-w-0">
              <h2 className="text-h4">{formatDate(completedAt)}</h2>
              <p className="mt-1 text-muted">
                {paths
                  .map(({ title, match }) => (match === undefined ? title : `${title} ${match}%`))
                  .join(', ')}
              </p>
            </div>
            <TextLink to={resultUrl(id)}>
              See the result<span className="sr-only"> of {formatDate(completedAt)}</span>
            </TextLink>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <ButtonLink to="/discover/questions">
          {unfinished ? 'Continue' : 'Take it again'}
        </ButtonLink>
        {unfinished && <p className="text-sm text-muted">{progress}</p>}
      </div>
    </>
  );
}

export function HistoryPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title="My results" />
      <PageHeader title="My results">
        What you discovered about yourself, newest first. Nobody else sees this page.
      </PageHeader>
      <QueryView query={useAssessmentOverview()} lines={5}>
        {(data) => <History data={data} />}
      </QueryView>
    </div>
  );
}
