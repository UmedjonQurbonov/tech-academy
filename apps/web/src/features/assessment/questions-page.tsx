import type { AssessmentAnswers, AssessmentAttempt, AssessmentQuestion } from '@wta/shared';
import { ASSESSMENT_SECTIONS } from '@wta/shared';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { mainProps } from '../../components/layout/app-shell.tsx';
import { Wordmark } from '../../components/layout/wordmark.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text, translate } from '../../i18n/index.ts';
import { useSession } from '../auth/session.ts';
import { readGuestAnswers, writeGuestAnswers } from './guest-answers.ts';
import {
  resultUrl,
  useCompleteAttempt,
  useCurrentAttempt,
  useQuestions,
  useSaveAnswer,
} from './queries.ts';
import { publicPage } from '../../i18n/pages.ts';

interface FlowProps {
  questions: AssessmentQuestion[];
  initialAnswers: AssessmentAnswers;
  /** Must finish before the next question appears, so that no answer is lost. */
  onAnswer: (questionId: string, optionId: string, all: AssessmentAnswers) => Promise<unknown>;
  onFinish: () => Promise<unknown>;
  exit: { to: string; label: string };
  /** The place for the exit button in the header, once it is there. */
  exitSlot: HTMLElement | null;
}

const t = text.discover;
const a = text.assessment;
const twoDigits = (value: number) => String(value).padStart(2, '0');

function Flow({ questions, initialAnswers, onAnswer, onFinish, exit, exitSlot }: FlowProps) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [saved, setSaved] = useState(initialAnswers);
  const [index, setIndex] = useState(() => {
    const firstOpen = questions.findIndex((question) => !initialAnswers[question.id]);
    return firstOpen === -1 ? questions.length - 1 : firstOpen;
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const navigate = useNavigate();
  const sections = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Screen reader and keyboard users continue from the new question, not from the old button.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    // On narrow screens the row of sections scrolls sideways.
    sections.current
      ?.querySelector('[aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);

  const question = questions[index];
  if (!question) return null;
  const { id, section, options } = question;
  const chosen = options.find((option) => option.id === answers[id])?.id;
  const isLast = index === questions.length - 1;
  const sectionIndex = ASSESSMENT_SECTIONS.indexOf(section);
  const firstOpen = questions.findIndex((item) => !answers[item.id]);

  /** Saves the answer on the screen, if there is a new one, and then moves on. */
  async function leave(then: () => unknown) {
    if (pending) return;
    setPending(true);
    setError(undefined);
    try {
      if (chosen && saved[id] !== chosen) {
        await onAnswer(id, chosen, answers);
        setSaved({ ...saved, [id]: chosen });
      }
      await then();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : text.common.wrong);
    } finally {
      setPending(false);
    }
  }

  function goTo(next: number) {
    moved.current = true;
    setIndex(next);
  }

  function submit() {
    if (!chosen) {
      setError(a.choose);
      return;
    }
    void leave(() => (isLast ? onFinish() : goTo(index + 1)));
  }

  return (
    <>
      {exitSlot &&
        createPortal(
          <Button
            variant="secondary"
            size="small"
            disabled={pending}
            onClick={() => void leave(() => navigate(exit.to))}
          >
            {exit.label}
          </Button>,
          exitSlot,
        )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge>
          {t.module} {a.sectionOf(sectionIndex + 1, ASSESSMENT_SECTIONS.length)} •{' '}
          {t.modules[section].title}
        </Badge>
        <span className="mono text-muted">
          {a.question} {twoDigits(index + 1)} / {questions.length}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={a.progress}
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + 1}
        aria-valuetext={a.questionOf(index + 1, questions.length)}
        className="mt-4 h-2 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>
      <nav ref={sections} aria-label={a.sections} className="-mx-1 mt-5 overflow-x-auto p-1">
        <ol className="grid w-max min-w-full grid-cols-6 gap-2">
          {ASSESSMENT_SECTIONS.map((item, i) => {
            const start = questions.findIndex((q) => q.section === item);
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-current={item === section ? 'step' : undefined}
                  // A section opens once every question before it has an answer.
                  disabled={pending || (firstOpen !== -1 && start > firstOpen)}
                  onClick={() => void leave(() => goTo(start))}
                  className="min-h-11 w-full cursor-pointer rounded-control border border-line bg-white px-3 text-xs font-semibold whitespace-nowrap text-muted transition-colors hover:border-primary disabled:cursor-not-allowed disabled:bg-transparent disabled:hover:border-line aria-[current=step]:border-primary aria-[current=step]:bg-lilac/40 aria-[current=step]:text-ink"
                >
                  {twoDigits(i + 1)}. {t.modules[item].short}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        noValidate
        className="mt-6 rounded-panel border border-line bg-white p-5 sm:p-10 lg:p-12"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <h1 ref={heading} id="question" tabIndex={-1} className="text-h3 outline-none">
          {translate(question.text)}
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
              className="flex min-h-15 cursor-pointer items-center gap-4 rounded-card border border-field bg-white px-5 py-4 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-lilac/35"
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
                className="size-5 shrink-0 accent-primary"
              />
              {translate(option.text)}
            </label>
          ))}
        </div>
        {error && (
          <div id="question-error" className="mt-6">
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-line pt-6">
          {index > 0 && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => void leave(() => goTo(index - 1))}
            >
              <Icon name="arrow_back" className="size-4" />
              {a.back}
            </Button>
          )}
          <Button type="submit" pending={pending} className="ml-auto">
            {isLast ? a.finish : a.next}
            <Icon name="arrow_forward" className="size-4" />
          </Button>
        </div>
      </form>
      <p className="mx-auto mt-8 max-w-xl text-center text-sm text-muted">{t.calm}</p>
    </>
  );
}

interface QuestionsProps {
  questions: AssessmentQuestion[];
  exitSlot: HTMLElement | null;
}

function GuestFlow(props: QuestionsProps) {
  const navigate = useNavigate();
  const [initialAnswers] = useState(readGuestAnswers);
  return (
    <Flow
      {...props}
      exit={{ to: '/discover', label: t.exit }}
      initialAnswers={initialAnswers}
      onAnswer={(_questionId, _optionId, all) => Promise.resolve(writeGuestAnswers(all))}
      onFinish={() => Promise.resolve(navigate('/discover/result'))}
    />
  );
}

interface SavedFlowProps extends QuestionsProps {
  attempt: AssessmentAttempt;
}

function SavedFlow({ attempt, ...props }: SavedFlowProps) {
  const navigate = useNavigate();
  const save = useSaveAnswer(attempt.id);
  const complete = useCompleteAttempt(attempt.id);
  return (
    <Flow
      {...props}
      exit={{ to: '/dashboard/assessment', label: t.saveExit }}
      initialAnswers={attempt.answers}
      onAnswer={(questionId, optionId) => save.mutateAsync({ questionId, optionId })}
      onFinish={async () => {
        await complete.mutateAsync();
        await navigate(resultUrl(attempt.id), { replace: true });
      }}
    />
  );
}

function SavedQuestions(props: QuestionsProps) {
  return (
    <QueryView query={useCurrentAttempt()} lines={6}>
      {(attempt) => <SavedFlow {...props} attempt={attempt} />}
    </QueryView>
  );
}

/** Nothing but the questions: the assessment has no site menu and no footer. */
function FocusLayout({ children }: { children: (exitSlot: HTMLElement | null) => ReactNode }) {
  const [exitSlot, setExitSlot] = useState<HTMLElement | null>(null);
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="container-page grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-3">
          <p className="text-sm">
            <TextLink to="/discover">{t.overview}</TextLink>
          </p>
          <p className="flex items-center gap-4">
            <Wordmark />
            <span className="eyebrow hidden border-l border-line-strong pl-4 sm:inline">
              {text.nav.discover}
            </span>
          </p>
          <div ref={setExitSlot} className="justify-self-end" />
        </div>
      </header>
      <main {...mainProps} className="mx-auto max-w-[53rem] px-4 py-8 outline-none sm:py-12">
        {children(exitSlot)}
      </main>
    </div>
  );
}

export function QuestionsPage() {
  const session = useSession();
  const questions = useQuestions();
  return (
    <FocusLayout>
      {(exitSlot) => (
        <>
          <PageMeta title={publicPage('/discover').title} />
          <QueryView query={session} lines={6}>
            {({ user }) => (
              <QueryView query={questions} lines={6}>
                {(items) =>
                  user ? (
                    <SavedQuestions questions={items} exitSlot={exitSlot} />
                  ) : (
                    <GuestFlow questions={items} exitSlot={exitSlot} />
                  )
                }
              </QueryView>
            )}
          </QueryView>
        </>
      )}
    </FocusLayout>
  );
}
