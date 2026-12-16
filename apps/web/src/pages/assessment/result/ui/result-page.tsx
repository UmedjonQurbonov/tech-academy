import { useParams } from 'react-router';
import { useSession } from '@/entities/session';
import { isNotFound } from '@/shared/api';
import { text } from '@/shared/i18n';
import { formatDate } from '@/shared/lib';
import { ButtonLink, Icon, NotFoundPage, PageMeta, QueryView, TextLink } from '@/shared/ui';
import { ResultView } from '@/widgets/assessment-result';
import { useAssessmentResult } from '../api/queries.ts';

export function ResultPage() {
  const { resultId = '' } = useParams();
  const name = useSession().data?.user?.displayName;
  const result = useAssessmentResult(resultId);
  if (isNotFound(result.error)) return <NotFoundPage />;
  return (
    <>
      <PageMeta title={text.assessment.result.tab} />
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
          note={text.assessment.result.completedOn(formatDate(result.data.completedAt))}
          actions={
            <ButtonLink to="/discover/questions" variant="outline">
              <Icon name="restart_alt" className="size-4" />
              {text.discover.retake}
            </ButtonLink>
          }
        >
          <h2 className="text-h4">{text.mentor.resultTitle}</h2>
          <p className="mt-2 mb-6 max-w-2xl text-sm">{text.mentor.resultBody}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink to="/mentor" state={{ draft: text.mentor.resultDraft }} variant="dark">
              <Icon name="wand_stars" className="size-4" />
              {text.mentor.talk}
            </ButtonLink>
            <TextLink to="/dashboard/assessment">{text.assessment.result.all}</TextLink>
          </div>
        </ResultView>
      )}
    </>
  );
}
