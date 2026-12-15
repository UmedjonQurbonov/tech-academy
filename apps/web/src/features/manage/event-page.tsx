import type { ManagedEvent } from '@wta/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { plural } from '../../lib/format.ts';
import { EventForm } from './event-form.tsx';
import { useCreateItem, useManagedItem, useManagedItemChange } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';
import { StatusPanel } from './status-panel.tsx';

const BackLink = () => (
  <p className="mb-4 text-sm">
    <TextLink to="/admin/events">All events</TextLink>
  </p>
);

export function NewEventPage() {
  const navigate = useNavigate();
  const create = useCreateItem('events');
  return (
    <div className="max-w-3xl">
      <PageMeta title="New event" />
      <BackLink />
      <PageHeader title="New event">
        It starts as a draft that only administrators can see.
      </PageHeader>
      <Card>
        <EventForm
          submitLabel="Create draft"
          onSave={(input) => create.mutateAsync(input)}
          onSaved={({ id }) => void navigate(`/admin/events/${id}`, { replace: true })}
        />
      </Card>
    </div>
  );
}

function EventEditor({ event }: { event: ManagedEvent }) {
  const update = useManagedItemChange('events', event.id);
  const status = useManagedItemChange('events', event.id);
  const [openedAt] = useState(() => Date.now());
  const isDraft = event.status === 'DRAFT';
  const canCancel = event.status === 'PUBLISHED' && Date.parse(event.endsAt) > openedAt;
  return (
    <div className="max-w-3xl">
      <PageMeta title={`Edit: ${event.title}`} />
      <h1 className="mb-4 text-3xl font-medium sm:text-4xl">{event.title}</h1>
      <StatusPanel
        badge={<StatusBadge status={event.status} />}
        info={`${plural(event.registrationCount, 'person', 'people')} registered`}
        title={event.title}
        isDraft={isDraft}
        change={status}
        viewUrl={isDraft ? undefined : `/events/${event.slug}`}
        publishLabel={isDraft ? 'Publish' : undefined}
        stop={
          canCancel
            ? {
                status: 'CANCELLED',
                label: 'Cancel event',
                cancelLabel: 'Keep event',
                title: 'Cancel this event?',
                text: 'Everyone who registered will get an email. The page stays and says that the event is cancelled. This cannot be undone.',
              }
            : undefined
        }
        listUrl="/admin/events"
      />
      {event.status === 'CANCELLED' ? (
        <p>A cancelled event cannot be changed. Create a new one if you plan it again.</p>
      ) : (
        <Card aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-2xl font-medium">
            Event details
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">
            {isDraft
              ? 'Save your changes before you publish.'
              : 'If you change the time, the place or the link, people who registered get an email.'}
          </p>
          <EventForm
            event={event}
            submitLabel="Save details"
            onSave={(body) => update.mutateAsync({ method: 'PATCH', body })}
          />
        </Card>
      )}
    </div>
  );
}

export function EventPage() {
  const { eventId = '' } = useParams();
  const event = useManagedItem('events', eventId);
  if (isNotFound(event.error)) return <NotFoundPage />;
  return (
    <>
      <BackLink />
      <QueryView query={event} lines={10}>
        {(data) => <EventEditor key={data.id} event={data} />}
      </QueryView>
    </>
  );
}
