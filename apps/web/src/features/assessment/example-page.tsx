import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { text } from '../../i18n/index.ts';
import { useExampleResult } from './queries.ts';
import { ResultView } from './result-view.tsx';

export function ExamplePage() {
  const example = useExampleResult();
  return (
    <>
      <PageMeta title="Sample result" />
      {example.data ? (
        <ResultView
          result={example.data}
          badge={text.result.sampleBadge}
          title={text.result.sampleTitle}
          lead="The answers behind this sample are invented. The result is calculated from them in the same way as yours will be."
        >
          <h2 className="text-h4">Now it is your turn</h2>
          <p className="mt-2 mb-6 max-w-2xl text-sm">
            Twenty short questions, no account needed. You can change any answer on the way.
          </p>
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
