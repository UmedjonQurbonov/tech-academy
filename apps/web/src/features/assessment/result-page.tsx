import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { isNotFound } from '../../lib/api.ts';
import { formatDate } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { useAssessmentResult } from './queries.ts';
import { ResultView } from './result-view.tsx';

export function ResultPage() {
  const { resultId = '' } = useParams();
  const name = useSession().data?.user?.displayName;
  const result = useAssessmentResult(resultId);
  if (isNotFound(result.error)) return <NotFoundPage />;
  return (
    <>
      <PageMeta title="Your result" />
      {!result.data && (
        <div className="container-page py-12">
          <QueryView query={result} lines={10}>
            {() => null}
          </QueryView>
        </div>
      )}
      {result.data && (
        <ResultView
          result={result.data}
          title={name ? `${text.result.title}, ${name}` : undefined}
          note={`Completed on ${formatDate(result.data.completedAt)}.`}
          actions={
            <ButtonLink to="/discover/questions" variant="outline">
              <Icon name="restart_alt" className="size-4" />
              {text.discover.retake}
            </ButtonLink>
          }
        >
          <h2 className="text-h4">Answers change with experience</h2>
          <p className="mt-2 max-w-2xl text-sm">
            Come back after a course or a few months. This result stays here, so you can compare
            them.
          </p>
          <p className="mt-4">
            <TextLink to="/dashboard/assessment">All results</TextLink>
          </p>
        </ResultView>
      )}
    </>
  );
}
