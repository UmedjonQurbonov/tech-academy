import type {
  EventCard,
  EventDetail,
  EventInput,
  EventListQuery,
  ManagedEvent,
  ManagedEventListItem,
  ManagedEventQuery,
  MyEvents,
  Paginated,
} from '@wta/shared';
import { formatMoment } from '@wta/shared';
import { conflict, invalid, notFound } from '../../lib/errors.ts';
import type { SendLater } from '../../lib/mail-sender.ts';
import { uniqueSlug } from '../../lib/slug.ts';
import type { Notify } from '../notifications/notifications.service.ts';
import type {
  EventCardRow,
  EventEditor,
  EventsRepository,
  ManagedEventRow,
} from './events.repository.ts';

export const toEventCard = ({
  _count,
  capacity,
  startsAt,
  endsAt,
  book,
  ...event
}: EventCardRow): EventCard => ({
  ...event,
  // Only a published book has a page to open.
  book: book?.status === 'PUBLISHED' ? { slug: book.slug, title: book.title } : null,
  startsAt: startsAt.toISOString(),
  endsAt: endsAt.toISOString(),
  seatsLeft: capacity === null ? null : Math.max(0, capacity - _count.registrations),
});

const toManaged = ({
  _count,
  startsAt,
  endsAt,
  book: _,
  ...event
}: ManagedEventRow): ManagedEvent => ({
  ...event,
  startsAt: startsAt.toISOString(),
  endsAt: endsAt.toISOString(),
  registrationCount: _count.registrations,
});

const describeWhen = ({ startsAt, timeZone }: ManagedEventRow) =>
  `${formatMoment(startsAt, timeZone)} (${timeZone})`;

interface EventsServiceDeps {
  repository: EventsRepository;
  sendLater: SendLater;
  notify: Notify;
  webOrigin: string;
}

export function createEventsService(deps: EventsServiceDeps) {
  const { repository, sendLater, notify, webOrigin } = deps;

  const edit = <T>(
    eventId: string,
    work: (editor: EventEditor, event: ManagedEventRow) => Promise<T>,
  ) =>
    repository.edit(eventId, async (editor) => {
      const event = await editor.read();
      if (!event) throw notFound('Event');
      return work(editor, event);
    });

  /** Writes to everyone who registered. */
  const writeToRegistered = (
    event: ManagedEventRow,
    type: 'EVENT_CHANGED' | 'EVENT_CANCELLED',
    subject: string,
    lines: string[],
  ) =>
    sendLater({ eventId: event.id }, async () => {
      const link = `/events/${event.slug}`;
      const text = [...lines, `${webOrigin}${link}`].join('\n\n');
      const people = await repository.listRegistered(event.id);
      await notify(
        people.map(({ id }) => id),
        { type, subject: event.title, link },
      );
      return people.map(({ email }) => ({ to: email, subject, text }));
    });

  const checkBook = async ({ bookId }: EventInput) => {
    if (bookId !== null && !(await repository.bookExists(bookId))) {
      throw invalid('bookId', 'Choose a published book.');
    }
  };

  return {
    async list(query: EventListQuery): Promise<Paginated<EventCard>> {
      const [events, total] = await repository.listPublished(query, new Date());
      return { items: events.map(toEventCard), page: query.page, pageSize: query.pageSize, total };
    },

    async getPublic(slug: string, userId: string | undefined): Promise<EventDetail> {
      const event = await repository.findPublic(slug);
      if (!event) throw notFound('Event');
      const { description, joinUrl, bookId: _, ...card } = event;
      const registered = userId !== undefined && (await repository.isRegistered(event.id, userId));
      return {
        ...toEventCard(card),
        description,
        registered,
        joinUrl: registered && event.status === 'PUBLISHED' ? joinUrl : '',
      };
    },

    async listMine(userId: string): Promise<MyEvents> {
      const [upcoming, past] = await repository.listMine(userId, new Date());
      return { upcoming: upcoming.map(toEventCard), past: past.map(toEventCard) };
    },

    register: (userId: string, eventId: string): Promise<void> =>
      edit(eventId, async (editor, event) => {
        if (event.status === 'DRAFT') throw notFound('Event');
        if (event.status === 'CANCELLED') throw conflict('This event is cancelled.');
        if (event.startsAt <= new Date()) throw conflict('This event has already started.');
        if (await editor.isRegistered(userId)) return;
        if (event.capacity !== null && event._count.registrations >= event.capacity) {
          throw conflict('All seats are taken.');
        }
        await editor.register(userId);
      }),

    unregister: (userId: string, eventId: string): Promise<void> =>
      edit(eventId, async (editor, event) => {
        if (event.status === 'DRAFT') throw notFound('Event');
        if (event.startsAt <= new Date()) throw conflict('This event has already started.');
        await editor.unregister(userId);
      }),

    async listManaged(query: ManagedEventQuery): Promise<Paginated<ManagedEventListItem>> {
      const [events, total] = await repository.listManaged(query);
      const items = events.map(({ _count, startsAt, ...event }) => ({
        ...event,
        startsAt: startsAt.toISOString(),
        registrationCount: _count.registrations,
      }));
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    async getManaged(eventId: string): Promise<ManagedEvent> {
      const event = await repository.find(eventId);
      if (!event) throw notFound('Event');
      return toManaged(event);
    },

    async create(input: EventInput): Promise<ManagedEvent> {
      await checkBook(input);
      const slug = await uniqueSlug(input.title, 'event', repository.slugExists);
      return toManaged(await repository.create(input, slug));
    },

    async update(eventId: string, input: EventInput): Promise<ManagedEvent> {
      await checkBook(input);
      const now = new Date();
      const { before, after } = await edit(eventId, async (editor, event) => {
        if (event.status === 'CANCELLED') throw conflict('A cancelled event cannot be changed.');
        if (event.status === 'PUBLISHED') {
          if (!input.description) throw conflict('A published event needs a description.');
          const moved = Date.parse(input.startsAt) !== event.startsAt.getTime();
          if (moved && Date.parse(input.startsAt) <= now.getTime()) {
            throw conflict('Choose a start in the future.');
          }
          if (input.capacity !== null && input.capacity < event._count.registrations) {
            throw conflict(`${event._count.registrations} people have already registered.`);
          }
        }
        if (Date.parse(input.startsAt) !== event.startsAt.getTime()) await editor.remindAgain();
        return { before: event, after: await editor.update(input) };
      });
      const changed =
        before.startsAt.getTime() !== after.startsAt.getTime() ||
        before.endsAt.getTime() !== after.endsAt.getTime() ||
        before.isOnline !== after.isOnline ||
        before.place !== after.place ||
        before.joinUrl !== after.joinUrl;
      if (after.status === 'PUBLISHED' && changed && after.startsAt > now) {
        writeToRegistered(after, 'EVENT_CHANGED', `Changed: ${after.title}`, [
          `The time or place of "${after.title}" has changed.`,
          `When: ${describeWhen(after)}`,
          `Where: ${after.isOnline ? 'online, the link is on the event page' : after.place}`,
          'If it no longer suits you, cancel your registration on the event page:',
        ]);
      }
      return toManaged(after);
    },

    publish: (eventId: string): Promise<ManagedEvent> =>
      edit(eventId, async (editor, event) => {
        if (event.status === 'CANCELLED') throw conflict('A cancelled event cannot be published.');
        if (event.status === 'PUBLISHED') return toManaged(event);
        if (!event.description) throw conflict('Add a description before publishing.');
        if (event.startsAt <= new Date()) throw conflict('Choose a start in the future.');
        return toManaged(await editor.update({ status: 'PUBLISHED' }));
      }),

    async cancel(eventId: string): Promise<ManagedEvent> {
      const { event, justCancelled } = await edit(eventId, async (editor, current) => {
        if (current.status === 'CANCELLED') return { event: current, justCancelled: false };
        if (current.status === 'DRAFT') throw conflict('Delete the draft instead.');
        if (current.endsAt <= new Date()) throw conflict('This event is already over.');
        return { event: await editor.update({ status: 'CANCELLED' }), justCancelled: true };
      });
      if (justCancelled) {
        writeToRegistered(event, 'EVENT_CANCELLED', `Cancelled: ${event.title}`, [
          `"${event.title}" will not take place.`,
          `It was planned for ${describeWhen(event)}.`,
          'We are sorry. You do not need to do anything.',
        ]);
      }
      return toManaged(event);
    },

    /** Only drafts: a published event may be in somebody's plans, so it is cancelled instead. */
    remove: (eventId: string): Promise<void> =>
      edit(eventId, async (editor, event) => {
        if (event.status !== 'DRAFT') throw conflict('Only drafts can be deleted.');
        await editor.remove();
      }),
  };
}

export type EventsService = ReturnType<typeof createEventsService>;
