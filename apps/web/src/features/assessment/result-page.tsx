import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { formatDate } from '../../lib/format.ts';
import { useAssessmentResult } from './queries.ts';
import { ResultView } from './result-view.tsx';

export function ResultPage() {
  const { resultId = '' } = useParams();
  const result = useAssessmentResult(resultId);
  if (isNotFound(result.error)) return <NotFoundPage />;
  return (
    <div className="container-page py-12">
      <PageMeta title="Your result" />
      <p className="mb-3 text-sm">
        <TextLink to="/dashboard/assessment">All results</TextLink>
      </p>
      <PageHeader title="Your result">
        {result.data && `Completed on ${formatDate(result.data.completedAt)}.`}
      </PageHeader>
      <QueryView query={result} lines={10}>
        {(data) => (
          <ResultView result={data}>
            <section className="rounded-card bg-lavender p-7 sm:p-10">
              <h2 className="text-2xl font-medium">Answers change with experience</h2>
              <p className="mt-3 mb-6 max-w-xl">
                Come back after a course or a few months. This result stays here, so you can compare
                them.
              </p>
              <ButtonLink to="/discover/questions" variant="secondary">
                Take it again
              </ButtonLink>
            </section>
          </ResultView>
        )}
      </QueryView>
    </div>
  );
}
