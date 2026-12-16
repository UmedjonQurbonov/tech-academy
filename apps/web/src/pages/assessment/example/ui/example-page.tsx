import { text } from '@/shared/i18n';
import { ButtonLink, PageMeta, QueryView } from '@/shared/ui';
import { ResultView } from '@/widgets/assessment-result';
import { useExampleResult } from '../api/queries.ts';

const t = text.assessment.sample;

export function ExamplePage() {
  const example = useExampleResult();
  return (
    <>
      <PageMeta title={t.tab} />
      {example.data ? (
        <ResultView
          result={example.data}
          badge={text.result.sampleBadge}
          title={text.result.sampleTitle}
          lead={t.lead}
        >
          <h2 className="text-h4">{t.turnTitle}</h2>
          <p className="mt-2 mb-6 max-w-2xl text-sm">{t.turn}</p>
          <ButtonLink to="/discover/questions" variant="dark">
            {text.discover.start}
          </ButtonLink>
        </ResultView>
      ) : (
        <div className="container-page py-12">
          <QueryView query={example} lines={10}>
            {() => null}
          </QueryView>
        </div>
      )}
    </>
  );
}
