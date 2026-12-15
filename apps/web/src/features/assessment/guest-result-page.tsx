import type { AssessmentAnswers } from '@wta/shared';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { ApiError } from '../../lib/api.ts';
import { useSession } from '../auth/session.ts';
import { readGuestAnswers } from './guest-answers.ts';
import { resultUrl, useGuestResult, useSaveGuestResult } from './queries.ts';
import { ResultView } from './result-view.tsx';

/** Logging in and registering return here, and then the result moves to the account. */
const returnHere = { from: '/discover/result' };

const isIncomplete = (error: unknown) => error instanceof ApiError && error.code === 'CONFLICT';

function GuestResult({ answers }: { answers: AssessmentAnswers }) {
  const result = useGuestResult(answers);
  if (isIncomplete(result.error)) return <Navigate to="/discover/questions" replace />;
  return (
    <QueryView query={result} lines={10}>
      {(data) => (
        <ResultView result={data}>
          <section className="rounded-card bg-lavender p-7 sm:p-10">
            <h2 className="text-2xl font-medium">Keep this result</h2>
            <p className="mt-3 mb-6 max-w-xl">
              Without an account it disappears when you close this tab. Create one to save it, take
              the courses and compare results later.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink to="/register" state={returnHere}>
                Create an account
              </ButtonLink>
              <span>
                Already with us?{' '}
                <TextLink to="/login" state={returnHere}>
                  Log in
                </TextLink>
              </span>
            </div>
          </section>
          <p>
            <TextLink to="/discover/questions">Change my answers</TextLink>
          </p>
        </ResultView>
      )}
    </QueryView>
  );
}

function SaveResult({ answers }: { answers: AssessmentAnswers }) {
  const saved = useSaveGuestResult(answers);
  if (isIncomplete(saved.error)) return <Navigate to="/discover/questions" replace />;
  return (
    <QueryView query={saved} lines={10}>
      {(id) => <Navigate to={resultUrl(id)} replace />}
    </QueryView>
  );
}

export function GuestResultPage() {
  const session = useSession();
  const [answers] = useState(readGuestAnswers);
  if (Object.keys(answers).length === 0) return <Navigate to="/discover" replace />;
  return (
    <div className="container-page py-12">
      <PageMeta title="Your result" />
      <PageHeader title="Your result" />
      <QueryView query={session} lines={10}>
        {({ user }) =>
          user ? <SaveResult answers={answers} /> : <GuestResult answers={answers} />
        }
      </QueryView>
    </div>
  );
}
