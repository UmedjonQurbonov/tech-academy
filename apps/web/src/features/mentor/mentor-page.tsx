import type { MentorProvider } from '@wta/shared';
import { Navigate, useParams } from 'react-router';
import { mainProps } from '../../components/layout/app-shell.tsx';
import { Footer } from '../../components/layout/footer.tsx';
import { Header } from '../../components/layout/header.tsx';
import { Lines } from '../../components/shared/lines.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { isNotFound } from '../../lib/api.ts';
import { useSession } from '../auth/session.ts';
import { Chat } from './chat.tsx';
import { Conversations } from './conversations.tsx';
import { useConversation, useMentor } from './queries.ts';
import { SettingsForm } from './settings-form.tsx';
import { publicPage } from '../../i18n/pages.ts';

const t = text.mentor;

/** What a visitor without an account sees. */
function Intro() {
  const { intro } = t;
  const returnHere = { from: '/mentor' };
  return (
    <>
      <section className="container-page section-y">
        <p className="eyebrow mb-5">{intro.eyebrow}</p>
        <h1 className="text-h1">
          <Lines>{intro.title}</Lines>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">{intro.lead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink to="/register" state={returnHere}>
            {intro.register}
          </ButtonLink>
          <p className="text-sm text-muted">
            {text.course.haveAccount}{' '}
            <TextLink to="/login" state={returnHere}>
              {text.nav.signIn}
            </TextLink>
          </p>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {intro.points.map(({ title, body }) => (
            <li key={title} className="rounded-card border border-line bg-white p-6">
              <h2 className="text-h5">{title}</h2>
              <p className="mt-2 text-sm text-muted">{body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-panel bg-lilac/45 p-6 sm:p-8">
          <h2 className="text-h4">{intro.noteTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm">{intro.note}</p>
        </div>
      </section>
    </>
  );
}

function Consent({ provider }: { provider: MentorProvider }) {
  const { consent } = t;
  return (
    <div className="container-page py-12">
      <PageHeader title={consent.title}>{t.tagline}.</PageHeader>
      <Card className="max-w-2xl">
        <ul className="mb-8 space-y-4">
          {consent.points(provider).map((point) => (
            <li key={point} className="flex gap-3">
              <Icon name="check" className="mt-1 size-4 text-primary" />
              {point}
            </li>
          ))}
        </ul>
        <SettingsForm provider={provider} action={consent.agree} />
        <p className="mt-6 text-sm">
          <TextLink to="/privacy">{consent.privacy}</TextLink>
        </p>
      </Card>
    </div>
  );
}

function Unavailable() {
  return (
    <div className="container-page py-12">
      <PageHeader title={t.unavailableTitle}>{t.unavailable}</PageHeader>
      <div className="flex flex-wrap gap-3">
        <ButtonLink to="/paths">{text.nav.paths}</ButtonLink>
        <ButtonLink to="/discover" variant="secondary">
          {text.nav.discover}
        </ButtonLink>
      </div>
    </div>
  );
}

function Mentor() {
  const { conversationId } = useParams();
  const overview = useMentor();
  const conversation = useConversation(conversationId);
  if (conversationId && isNotFound(conversation.error)) return <Navigate to="/mentor" replace />;
  if (!overview.data) {
    return (
      <div className="container-page py-12">
        <QueryView query={overview} lines={8}>
          {() => null}
        </QueryView>
      </div>
    );
  }
  if (!overview.data.available) return <Unavailable />;
  if (!overview.data.settings) return <Consent provider={overview.data.provider} />;
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <Conversations overview={overview.data} currentId={conversationId} />
      <Chat overview={overview.data} conversationId={conversationId} />
    </div>
  );
}

/** A chat fills the screen and has no footer. Everything else on this address is a usual page. */
export function MentorPage() {
  const session = useSession();
  const user = session.data?.user;
  const { data } = useMentor(Boolean(user));
  const isChat = Boolean(user && data?.available && data.settings);
  return (
    <div className={`flex flex-col ${isChat ? 'h-dvh' : 'min-h-dvh'}`}>
      <PageMeta {...publicPage('/mentor')} />
      <Header />
      <main {...mainProps} className="flex min-h-0 flex-1 flex-col outline-none">
        {session.isSuccess ? (
          user ? (
            <Mentor />
          ) : (
            <Intro />
          )
        ) : (
          <div className="container-page py-12">
            <QueryView query={session} lines={8}>
              {() => null}
            </QueryView>
          </div>
        )}
      </main>
      {!isChat && <Footer />}
    </div>
  );
}
