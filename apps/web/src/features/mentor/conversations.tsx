import type { MentorConversationSummary, MentorOverview } from '@wta/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Dialog } from '../../components/ui/dialog.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text, translate } from '../../i18n/index.ts';
import { useAssessmentOverview, resultUrl } from '../assessment/queries.ts';
import { useForgetMentor } from './queries.ts';
import { SettingsForm } from './settings-form.tsx';

const t = text.mentor;
const WEEK_MS = 7 * 86_400_000;

function groupByAge(conversations: MentorConversationSummary[]) {
  const midnight = new Date().setHours(0, 0, 0, 0);
  const age = ({ lastMessageAt }: MentorConversationSummary) => {
    const time = Date.parse(lastMessageAt);
    if (time >= midnight) return t.today;
    return time >= midnight - WEEK_MS ? t.week : t.earlier;
  };
  return [t.today, t.week, t.earlier]
    .map((title) => ({ title, items: conversations.filter((item) => age(item) === title) }))
    .filter(({ items }) => items.length > 0);
}

function LinkedProfile({ shared }: { shared: boolean }) {
  const latest = useAssessmentOverview().data?.history[0];
  const [best] = latest?.paths ?? [];
  return (
    <section
      aria-labelledby="linked-profile"
      className="rounded-card border border-line bg-white p-4 text-sm"
    >
      <p className="flex items-baseline justify-between gap-3">
        <span id="linked-profile" className="eyebrow">
          {t.profile}
        </span>
        {shared && best?.match !== undefined && <span className="mono">{best.match}% Match</span>}
      </p>
      <p className="mt-2 text-muted">
        {!latest
          ? t.noResult
          : shared
            ? `${t.directions}: ${latest.paths.map(({ title }) => translate(title)).join(', ')}`
            : t.notShared}
      </p>
      <p className="mt-3">
        {latest ? (
          <TextLink to={resultUrl(latest.id)}>{t.report}</TextLink>
        ) : (
          <TextLink to="/discover">{t.assessment}</TextLink>
        )}
      </p>
    </section>
  );
}

function SettingsDialog({ overview, onClose }: { overview: MentorOverview; onClose: () => void }) {
  const forget = useForgetMentor();
  return (
    <Dialog title={t.settings.title} onCancel={onClose}>
      <div className="mt-6">
        <SettingsForm
          provider={overview.provider}
          settings={overview.settings ?? undefined}
          action={t.settings.save}
          onSaved={onClose}
        />
      </div>
      <div className="mt-8 border-t border-line pt-6">
        <h3 className="text-h5">{t.settings.forgetTitle}</h3>
        <p className="mt-2 mb-4 text-sm text-muted">{t.settings.forget}</p>
        {forget.isError && <Alert tone="error">{forget.error.message}</Alert>}
        <div className="mt-4 flex flex-wrap justify-between gap-3">
          <Button variant="danger" pending={forget.isPending} onClick={() => forget.mutate()}>
            {t.settings.forgetAction}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            {t.settings.close}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function Conversations({
  overview,
  currentId,
}: {
  overview: MentorOverview;
  currentId: string | undefined;
}) {
  // Closed at first on small screens, so that the chat comes first. Always open on large ones.
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  return (
    <aside
      aria-label={t.conversations}
      className="flex shrink-0 flex-col border-b border-line px-4 py-3 sm:px-6 lg:w-80 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:py-6"
    >
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center justify-between font-semibold lg:hidden"
        aria-expanded={open}
        aria-controls="conversations"
        onClick={() => setOpen(!open)}
      >
        {t.conversations}
        <Icon
          name="keyboard_arrow_down"
          className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        id="conversations"
        className={`${open ? 'flex' : 'hidden'} max-h-[60dvh] flex-1 flex-col gap-6 overflow-y-auto py-3 lg:flex lg:max-h-none lg:overflow-visible lg:py-0`}
      >
        <ButtonLink to="/mentor" onClick={() => setOpen(false)}>
          <Icon name="add" className="size-4" />
          {t.create}
        </ButtonLink>
        <nav aria-label={t.conversations} className="flex-1 space-y-5">
          {overview.conversations.length === 0 && <p className="text-sm text-muted">{t.none}</p>}
          {groupByAge(overview.conversations).map(({ title, items }) => (
            <div key={title}>
              <p className="eyebrow mb-2">{title}</p>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/mentor/${item.id}`}
                      aria-current={item.id === currentId ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-center rounded-control border border-transparent px-3 py-2 text-sm wrap-anywhere hover:bg-lilac/40 aria-[current=page]:border-primary/30 aria-[current=page]:bg-lilac/60 aria-[current=page]:font-medium"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <LinkedProfile shared={overview.settings?.shareProfile ?? false} />
        <Button variant="secondary" size="small" onClick={() => setSettings(true)}>
          <Icon name="tune" className="size-4" />
          {t.settings.open}
        </Button>
      </div>
      {settings && <SettingsDialog overview={overview} onClose={() => setSettings(false)} />}
    </aside>
  );
}
