import type { AssessmentAnswers } from '@wta/shared';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { ApiError } from '../../lib/api.ts';
import { useSession } from '../auth/session.ts';
import { readGuestAnswers } from './guest-answers.ts';
import { resultUrl, useGuestResult, useSaveGuestResult } from './queries.ts';
import { ResultView } from './result-view.tsx';
import { text } from '../../i18n/index.ts';

const t = text.assessment.result;

/** Logging in and registering return here, and then the result moves to the account. */
const returnHere = { from: '/discover/result' };

const isIncomplete = (error: unknown) => error instanceof ApiError && error.code === 'CONFLICT';

function GuestResult({ answers }: { answers: AssessmentAnswers }) {
  const result = useGuestResult(answers);
  if (isIncomplete(result.error)) return <Navigate to="/discover/questions" replace />;
  if (!result.data) {
    return (
      <div className="container-page py-12">
        <QueryView query={result} lines={10}>
          {() => null}
        </QueryView>
      </div>
    );
  }
  return (
    <ResultView
      result={result.data}
      actions={
        <ButtonLink to="/discover/questions" variant="outline">
          {t.change}
        </ButtonLink>
      }
    >
      <h2 className="text-h4">{t.keepTitle}</h2>
      <p className="mt-2 mb-6 max-w-2xl text-sm">{t.keep}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ButtonLink to="/register" state={returnHere} variant="dark">
          {text.common.createAccount}
        </ButtonLink>
        <span className="text-sm">
          {text.common.haveAccount}{' '}
          <TextLink to="/login" state={returnHere}>
            {text.common.signIn}
          </TextLink>
        </span>
      </div>
    </ResultView>
  );
}

function SaveResult({ answers }: { answers: AssessmentAnswers }) {
  const saved = useSaveGuestResult(answers);
  if (isIncomplete(saved.error)) return <Navigate to="/discover/questions" replace />;
  return (
    <div className="container-page py-12">
      <QueryView query={saved} lines={10}>
        {(id) => <Navigate to={resultUrl(id)} replace />}
      </QueryView>
    </div>
  );
}

export function GuestResultPage() {
  const session = useSession();
  const [answers] = useState(readGuestAnswers);
  if (Object.keys(answers).length === 0) return <Navigate to="/discover" replace />;
  return (
    <>
      <PageMeta title={t.tab} />
      {session.data ? (
        session.data.user ? (
          <SaveResult answers={answers} />
        ) : (
          <GuestResult answers={answers} />
        )
      ) : (
        <div className="container-page py-12">
          <QueryView query={session} lines={10}>
            {() => null}
          </QueryView>
        </div>
      )}
    </>
  );
}
