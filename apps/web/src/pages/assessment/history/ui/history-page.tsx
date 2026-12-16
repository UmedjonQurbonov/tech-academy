import type { AssessmentOverview } from '@wta/shared';
import { resultUrl, useAssessmentOverview } from '@/entities/assessment';
import { text, translate } from '@/shared/i18n';
import { formatDate } from '@/shared/lib';
import { ButtonLink, EmptyState, PageHeader, PageMeta, QueryView, TextLink } from '@/shared/ui';

const t = text.assessment.history;

function History({
  data: { history, answeredCount, questionCount },
}: {
  data: AssessmentOverview;
}) {
  const unfinished = answeredCount > 0;
  const progress = text.assessment.answered(answeredCount, questionCount);
  if (history.length === 0) {
    return (
      <EmptyState title={t.none}>
        <p>{unfinished ? progress : t.noneBody}</p>
        <ButtonLink to="/discover/questions">
          {unfinished ? text.assessment.next : t.start}
        </ButtonLink>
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
                  .map(({ title, match }) =>
                    [translate(title), match !== undefined && `${match}%`]
                      .filter(Boolean)
                      .join(' '),
                  )
                  .join(', ')}
              </p>
            </div>
            <TextLink to={resultUrl(id)}>
              {t.open}
              <span className="sr-only"> {t.of(formatDate(completedAt))}</span>
            </TextLink>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <ButtonLink to="/discover/questions">
          {unfinished ? text.assessment.next : t.again}
        </ButtonLink>
        {unfinished && <p className="text-sm text-muted">{progress}</p>}
      </div>
    </>
  );
}

export function HistoryPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <QueryView query={useAssessmentOverview()} lines={5}>
        {(data) => <History data={data} />}
      </QueryView>
    </div>
  );
}
