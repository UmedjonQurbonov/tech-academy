import type { EventDetail } from '@wta/shared';
import { useState } from 'react';
import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import { ExternalLink, TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { formatEnum, plural } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { EventTime } from './event-time.tsx';
import { useEvent, useRegistration } from './queries.ts';

function Registered({ event }: { event: EventDetail }) {
  const registration = useRegistration(event.id);
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="space-y-5">
      <Alert tone="success">You are registered.</Alert>
      {event.joinUrl && (
        <p>
          <ExternalLink href={event.joinUrl}>Join online</ExternalLink>
          <span className="mt-1 block text-sm text-muted">
            Only people who registered see this link.
          </span>
        </p>
      )}
      {event.isOnline && !event.joinUrl && (
        <p className="text-sm text-muted">The link to join will appear here before the event.</p>
      )}
      <Button variant="secondary" className="w-full" onClick={() => setConfirming(true)}>
        Cancel registration
      </Button>
      {confirming && (
        <ConfirmDialog
          title="Cancel your registration?"
          confirmLabel="Cancel registration"
          cancelLabel="Keep it"
          pending={registration.isPending}
          error={registration.error}
          onCancel={() => setConfirming(false)}
          onConfirm={() => registration.mutate(false, { onSuccess: () => setConfirming(false) })}
        >
          <p>Your seat will be free for someone else.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function RegisterAction({ event }: { event: EventDetail }) {
  const user = useSession().data?.user;
  const registration = useRegistration(event.id);
  // The time when the page was opened. The API has the last word.
  const [openedAt] = useState(() => Date.now());
  const from = { from: `/events/${event.slug}` };

  if (event.status === 'CANCELLED') {
    return <Alert tone="error">This event is cancelled.</Alert>;
  }
  if (Date.parse(event.endsAt) <= openedAt) {
    return <p className="text-sm text-muted">This event is over.</p>;
  }
  if (Date.parse(event.startsAt) <= openedAt) {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-muted">This event has started. Registration is closed.</p>
        {event.joinUrl && <ExternalLink href={event.joinUrl}>Join online</ExternalLink>}
      </div>
    );
  }
  if (event.registered) return <Registered event={event} />;
  if (event.seatsLeft === 0) {
    return (
      <p className="text-sm text-muted">
        All seats are taken. A seat may become free if someone cancels.
      </p>
    );
  }
  if (!user) {
    return (
      <>
        <ButtonLink to="/register" state={from} className="w-full">
          Create an account to register
        </ButtonLink>
        <p className="mt-4 text-center text-sm text-muted">
          Already with us?{' '}
          <TextLink to="/login" state={from}>
            Sign in
          </TextLink>
        </p>
      </>
    );
  }
  return (
    <div className="space-y-4">
      <Button
        className="w-full"
        pending={registration.isPending}
        onClick={() => registration.mutate(true)}
      >
        Register
      </Button>
      {registration.isError && <Alert tone="error">{registration.error.message}</Alert>}
    </div>
  );
}

function EventView({ event }: { event: EventDetail }) {
  return (
    <div className="container-page grid grid-cols-1 items-start gap-x-16 gap-y-10 py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <PageMeta title={event.title} description={event.summary} />
      <div>
        <p className="text-sm">
          <TextLink to="/events">All events</TextLink>
        </p>
        <h1 className="mt-3 text-h1">{event.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{event.summary}</p>
        {event.isDemo && (
          <p className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <Badge>Demo</Badge> A sample event. It will not take place.
          </p>
        )}
        <section className="mt-12">
          <h2 className="mb-5 text-h3">About the event</h2>
          <Markdown>{event.description}</Markdown>
        </section>
      </div>
      <aside className="rounded-card border border-line bg-white p-6">
        <dl className="mb-6 space-y-4">
          <div>
            <dt className="text-sm text-muted">When</dt>
            <dd className="mt-0.5 font-semibold [&_span+span]:font-normal">
              <EventTime event={event} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Where</dt>
            <dd className="mt-0.5 font-semibold wrap-anywhere">
              {event.isOnline ? 'Online' : event.place}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Type</dt>
            <dd className="mt-0.5 font-semibold">{formatEnum(event.type)}</dd>
          </div>
          {event.book && (
            <div>
              <dt className="text-sm text-muted">Book</dt>
              <dd className="mt-0.5">
                <TextLink to={`/reading-room/${event.book.slug}`}>{event.book.title}</TextLink>
              </dd>
            </div>
          )}
          {event.seatsLeft !== null && (
            <div>
              <dt className="text-sm text-muted">Seats</dt>
              <dd className="mt-0.5 font-semibold">{plural(event.seatsLeft, 'seat')} left</dd>
            </div>
          )}
        </dl>
        <RegisterAction event={event} />
      </aside>
    </div>
  );
}

export function EventPage() {
  const { slug = '' } = useParams();
  const event = useEvent(slug);
  if (isNotFound(event.error)) return <NotFoundPage />;
  return event.data ? (
    <EventView event={event.data} />
  ) : (
    <div className="container-page py-12">
      <QueryView query={event} lines={8}>
        {() => null}
      </QueryView>
    </div>
  );
}
