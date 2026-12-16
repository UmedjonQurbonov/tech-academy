import type { MentorMessage, MentorOverview } from '@wta/shared';
import { MENTOR_MESSAGE_MAX } from '@wta/shared';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Markdown } from '../../components/shared/markdown.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import { control } from '../../components/ui/field.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { countOf } from '../../lib/format.ts';
import { useAsk, useConversation, useDeleteConversation, useStopAnswer } from './queries.ts';
import { dateFormat } from '../../i18n/dates.ts';

const t = text.mentor;
const time = dateFormat({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/** Closer to the end than this, the page follows the answer as it grows. */
const FOLLOW_DISTANCE = 120;

const bubble = 'max-w-[52rem] rounded-card border px-5 py-4';

function Message({ message }: { message: MentorMessage }) {
  const { role, content, status, createdAt } = message;
  const isStudent = role === 'STUDENT';
  return (
    <li className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'}`}>
      <p className="mb-1.5 text-xs text-muted">
        {isStudent ? t.you : t.name} • {time(new Date(createdAt))}
      </p>
      {isStudent ? (
        <p className={`${bubble} border-lilac bg-lilac whitespace-pre-line wrap-anywhere`}>
          {content}
        </p>
      ) : (
        <div className={`${bubble} w-full border-line bg-cream wrap-anywhere`}>
          <Markdown>{content}</Markdown>
        </div>
      )}
      {status !== 'COMPLETE' && (
        <p className="mt-1.5 text-sm text-muted">
          {status === 'STOPPED' ? t.stopped : t.interrupted}
        </p>
      )}
    </li>
  );
}

function Writing({ answer }: { answer: string }) {
  return (
    <li className="flex flex-col items-start">
      <p className="mb-1.5 text-xs text-muted">{t.name}</p>
      <div className={`${bubble} border-line bg-cream wrap-anywhere ${answer && 'w-full'}`}>
        {answer ? (
          <Markdown>{answer}</Markdown>
        ) : (
          <p className="flex items-center gap-3 text-muted">
            <Icon name="progress_activity" className="size-4 animate-spin" />
            {t.thinking}
          </p>
        )}
      </div>
    </li>
  );
}

function Welcome({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="mx-auto max-w-2xl py-6 lg:py-16">
      <h2 className="text-h3">{t.welcome}</h2>
      <p className="mt-3 text-muted">{t.welcomeBody}</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {t.starters.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onPick(question)}
              className="h-full min-h-14 w-full cursor-pointer rounded-card border border-line bg-cream px-5 py-4 text-left text-sm font-medium hover:border-primary hover:bg-lilac/40"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DeleteButton({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteConversation();
  const navigate = useNavigate();
  return (
    <>
      <button
        type="button"
        aria-label={t.remove}
        onClick={() => setOpen(true)}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted hover:text-ink"
      >
        <Icon name="delete" className="size-5" />
      </button>
      {open && (
        <ConfirmDialog
          title={t.removeTitle}
          confirmLabel={t.remove}
          pending={remove.isPending}
          error={remove.error}
          onCancel={() => setOpen(false)}
          onConfirm={() => remove.mutate(id, { onSuccess: () => void navigate('/mentor') })}
        >
          <p className="font-semibold wrap-anywhere">{title}</p>
          <p>{t.removeBody}</p>
        </ConfirmDialog>
      )}
    </>
  );
}

/** The answer that is being written. It belongs to one conversation, which may not be on screen. */
interface Live {
  conversationId: string | undefined;
  answer: string;
}

export function Chat({
  overview,
  conversationId,
}: {
  overview: MentorOverview;
  conversationId: string | undefined;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const conversation = useConversation(conversationId);
  const [draft, setDraft] = useState(
    () => (location.state as { draft?: string } | null)?.draft ?? '',
  );
  const [live, setLive] = useState<Live | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  // The conversation on screen at the moment an event arrives, not when the question was sent.
  const shownId = useRef(conversationId);
  useEffect(() => {
    shownId.current = conversationId;
  }, [conversationId]);

  const ask = useAsk({
    onStart: (id) => {
      setLive({ conversationId: id, answer: '' });
      if (shownId.current === undefined) {
        void navigate(`/mentor/${id}`, { replace: true, state: { keepFocus: true } });
      }
    },
    onText: (part) => setLive((old) => old && { ...old, answer: old.answer + part }),
  });
  const stop = useStopAnswer();

  const messages = conversation.data?.messages ?? [];
  const isLive = live !== null && live.conversationId === conversationId;

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && following.current) element.scrollTop = element.scrollHeight;
  }, [messages.length, isLive, live?.answer]);

  function pick(question: string) {
    setDraft(question);
    field.current?.focus();
  }

  function send() {
    const content = draft.trim();
    if (!content || ask.isPending) return;
    setDraft('');
    following.current = true;
    setLive({ conversationId, answer: '' });
    ask.mutate(
      { conversationId, content },
      {
        onError: () => {
          // Nothing was kept, so the question goes back to where it was written.
          setDraft((current) => current || content);
          if (!conversationId && shownId.current) {
            void navigate('/mentor', { replace: true, state: { keepFocus: true } });
          }
        },
        onSettled: () => setLive(null),
      },
    );
  }

  const noneLeft = overview.remaining === 0;
  return (
    <section aria-labelledby="aira" className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
      <header className="flex items-center gap-4 border-b border-line px-4 py-4 sm:px-8">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white"
        >
          <Icon name="wand_stars" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3">
            <h1 id="aira" className="text-h4">
              {t.name}
            </h1>
            <Badge>{t.badge}</Badge>
          </div>
          <p className="text-sm text-muted max-sm:hidden">{t.tagline}</p>
        </div>
        {conversation.data && !isLive && (
          <DeleteButton id={conversation.data.id} title={conversation.data.title} />
        )}
      </header>

      <div
        ref={scroller}
        // Scrolls on its own, so it must be reachable by keyboard.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={t.conversations}
        className="relative min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8"
        onScroll={({ currentTarget: element }) => {
          following.current =
            element.scrollHeight - element.scrollTop - element.clientHeight < FOLLOW_DISTANCE;
        }}
      >
        {conversationId && !conversation.data ? (
          <QueryView query={conversation} lines={6}>
            {() => null}
          </QueryView>
        ) : messages.length === 0 && !isLive ? (
          <Welcome onPick={pick} />
        ) : (
          <ol className="mx-auto max-w-4xl space-y-6">
            {messages.map((message) => (
              <Message key={message.id} message={message} />
            ))}
            {isLive && <Writing answer={live.answer} />}
          </ol>
        )}
      </div>

      {/* Announces the state only: reading every new word aloud would be unbearable. */}
      <p role="status" className="sr-only">
        {isLive ? t.writing : ask.isSuccess ? t.answered : ''}
      </p>

      <form
        className="border-t border-line px-4 py-4 sm:px-8"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <div className="mx-auto max-w-4xl space-y-3">
          {ask.isError && <Alert tone="error">{ask.error.message}</Alert>}
          <div className="flex items-end gap-3">
            <label htmlFor="question" className="sr-only">
              {t.field}
            </label>
            <textarea
              id="question"
              ref={field}
              rows={2}
              maxLength={MENTOR_MESSAGE_MAX}
              placeholder={t.placeholder}
              className={`${control} max-h-40 resize-none`}
              value={draft}
              onChange={({ target }) => setDraft(target.value)}
              onKeyDown={(event) => {
                // While a word is being composed, Enter belongs to the keyboard layout.
                if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) {
                  return;
                }
                event.preventDefault();
                send();
              }}
            />
            {ask.isPending ? (
              <Button variant="secondary" onClick={() => stop.mutate()}>
                <Icon name="stop" className="size-4" />
                {t.stop}
              </Button>
            ) : (
              <Button type="submit" disabled={noneLeft}>
                {t.send}
                <Icon name="arrow_forward" className="size-4 max-sm:hidden" />
              </Button>
            )}
          </div>
          <p className="flex flex-wrap justify-between gap-x-6 text-xs text-muted">
            <span>{t.caution}</span>
            <span>
              {noneLeft
                ? t.noneLeft
                : t.left(countOf(overview.remaining, text.common.units.question))}
            </span>
          </p>
        </div>
      </form>
    </section>
  );
}
