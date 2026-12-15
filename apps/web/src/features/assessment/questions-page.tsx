import type { AssessmentAnswers, AssessmentAttempt, AssessmentQuestion } from '@wta/shared';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { useSession } from '../auth/session.ts';
import { readGuestAnswers, writeGuestAnswers } from './guest-answers.ts';
import {
  resultUrl,
  useCompleteAttempt,
  useCurrentAttempt,
  useQuestions,
  useSaveAnswer,
} from './queries.ts';

interface FlowProps {
  questions: AssessmentQuestion[];
  initialAnswers: AssessmentAnswers;
  /** Must finish before the next question appears, so that no answer is lost. */
  onAnswer: (questionId: string, optionId: string, all: AssessmentAnswers) => Promise<unknown>;
  onFinish: () => Promise<unknown>;
}

function Flow({ questions, initialAnswers, onAnswer, onFinish }: FlowProps) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [saved, setSaved] = useState(initialAnswers);
  const [index, setIndex] = useState(() => {
    const firstOpen = questions.findIndex((question) => !initialAnswers[question.id]);
    return firstOpen === -1 ? questions.length - 1 : firstOpen;
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Screen reader and keyboard users continue from the new question, not from the old button.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);

  const question = questions[index];
  if (!question) return null;
  const { id, text, options } = question;
  const chosen = options.find((option) => option.id === answers[id])?.id;
  const isLast = index === questions.length - 1;

  function goTo(next: number) {
    moved.current = true;
    setError(undefined);
    setIndex(next);
  }

  async function submit() {
    if (pending) return;
    if (!chosen) {
      setError('Choose the answer that is closest to you.');
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      if (saved[id] !== chosen) {
        await onAnswer(id, chosen, answers);
        setSaved({ ...saved, [id]: chosen });
      }
      if (isLast) await onFinish();
      else goTo(index + 1);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <ProgressBar
        done={index + 1}
        total={questions.length}
        label="Assessment progress"
        text={`Question ${index + 1} of ${questions.length}`}
      />
      <h1
        ref={heading}
        id="question"
        tabIndex={-1}
        className="mt-10 text-2xl font-medium outline-none sm:text-3xl"
      >
        {text}
      </h1>
      <div
        role="radiogroup"
        aria-labelledby="question"
        aria-describedby={error && 'question-error'}
        className="mt-8 space-y-3"
      >
        {options.map((option) => (
          <label
            key={`${id}-${option.id}`}
            className="flex min-h-14 cursor-pointer items-center gap-4 rounded-control border border-field bg-white px-5 py-3.5 transition-colors hover:border-violet has-checked:border-violet has-checked:bg-lavender"
          >
            <input
              type="radio"
              name={id}
              value={option.id}
              checked={chosen === option.id}
              onChange={() => {
                setAnswers({ ...answers, [id]: option.id });
                setError(undefined);
              }}
              className="size-5 shrink-0 accent-violet"
            />
            {option.text}
          </label>
        ))}
      </div>
      {error && (
        <div id="question-error" className="mt-6">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <div className="mt-10 flex flex-wrap gap-3">
        {index > 0 && (
          <Button variant="secondary" disabled={pending} onClick={() => goTo(index - 1)}>
            Back
          </Button>
        )}
        <Button type="submit" pending={pending}>
          {isLast ? 'See my result' : 'Next'}
        </Button>
      </div>
    </form>
  );
}

function GuestFlow({ questions }: { questions: AssessmentQuestion[] }) {
  const navigate = useNavigate();
  const [initialAnswers] = useState(readGuestAnswers);
  return (
    <Flow
      questions={questions}
      initialAnswers={initialAnswers}
      onAnswer={(_questionId, _optionId, all) => Promise.resolve(writeGuestAnswers(all))}
      onFinish={() => Promise.resolve(navigate('/discover/result'))}
    />
  );
}

interface SavedFlowProps {
  questions: AssessmentQuestion[];
  attempt: AssessmentAttempt;
}

function SavedFlow({ questions, attempt }: SavedFlowProps) {
  const navigate = useNavigate();
  const save = useSaveAnswer(attempt.id);
  const complete = useCompleteAttempt(attempt.id);
  return (
    <Flow
      questions={questions}
      initialAnswers={attempt.answers}
      onAnswer={(questionId, optionId) => save.mutateAsync({ questionId, optionId })}
      onFinish={async () => {
        await complete.mutateAsync();
        await navigate(resultUrl(attempt.id), { replace: true });
      }}
    />
  );
}

function SavedQuestions({ questions }: { questions: AssessmentQuestion[] }) {
  return (
    <QueryView query={useCurrentAttempt()} lines={6}>
      {(attempt) => <SavedFlow questions={questions} attempt={attempt} />}
    </QueryView>
  );
}

export function QuestionsPage() {
  const session = useSession();
  const questions = useQuestions();
  return (
    <div className="container-page max-w-3xl py-12 lg:py-16">
      <PageMeta title="Discover yourself" />
      <QueryView query={session} lines={6}>
        {({ user }) => (
          <QueryView query={questions} lines={6}>
            {(items) =>
              user ? <SavedQuestions questions={items} /> : <GuestFlow questions={items} />
            }
          </QueryView>
        )}
      </QueryView>
    </div>
  );
}
