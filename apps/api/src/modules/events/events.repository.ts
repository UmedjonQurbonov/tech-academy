import type { EventInput, EventListQuery, EventStatus, ManagedEventQuery } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';

const DAY_MS = 86_400_000;
const PAST_LIMIT = 50;
const registrationCount = { _count: { select: { registrations: true } } } as const;

export const eventCardSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  type: true,
  status: true,
  isOnline: true,
  place: true,
  startsAt: true,
  endsAt: true,
  timeZone: true,
  capacity: true,
  isDemo: true,
  book: { select: { slug: true, title: true, status: true } },
  ...registrationCount,
} satisfies Prisma.EventSelect;
export type EventCardRow = Prisma.EventGetPayload<{ select: typeof eventCardSelect }>;

const managedSelect = {
  ...eventCardSelect,
  description: true,
  bookId: true,
  joinUrl: true,
} satisfies Prisma.EventSelect;
export type ManagedEventRow = Prisma.EventGetPayload<{ select: typeof managedSelect }>;

function periodFilter(when: EventListQuery['when'], now: Date): Prisma.EventWhereInput {
  if (when === 'past') return { endsAt: { lte: now } };
  const days = when === 'week' ? 7 : when === 'month' ? 30 : undefined;
  return {
    endsAt: { gt: now },
    startsAt: days && { lt: new Date(now.getTime() + days * DAY_MS) },
  };
}

/** Changes to one event whose row is locked, see `edit`. */
const createEventEditor = (tx: Prisma.TransactionClient, eventId: string) => ({
  read: () => tx.event.findUnique({ where: { id: eventId }, select: managedSelect }),
  update: (data: EventInput | { status: EventStatus }) =>
    tx.event.update({ where: { id: eventId }, data, select: managedSelect }),
  /** After the start has changed, people are reminded of the new one. */
  remindAgain: () => tx.event.update({ where: { id: eventId }, data: { remindedAt: null } }),
  remove: () => tx.event.delete({ where: { id: eventId } }),
  isRegistered: async (userId: string) =>
    (await tx.eventRegistration.count({ where: { eventId, userId } })) > 0,
  register: (userId: string) => tx.eventRegistration.create({ data: { eventId, userId } }),
  unregister: (userId: string) => tx.eventRegistration.deleteMany({ where: { eventId, userId } }),
});
export type EventEditor = ReturnType<typeof createEventEditor>;

export const createEventsRepository = (db: Db) => ({
  bookExists: async (id: string) =>
    (await db.book.count({ where: { id, status: { not: 'DRAFT' } } })) > 0,

  listPublished({ type, place, when, page, pageSize }: EventListQuery, now: Date) {
    const where: Prisma.EventWhereInput = {
      status: 'PUBLISHED',
      type,
      isOnline: place && place === 'online',
      ...periodFilter(when, now),
    };
    const direction = when === 'past' ? 'desc' : 'asc';
    return db.$transaction([
      db.event.findMany({
        where,
        select: eventCardSelect,
        orderBy: [{ startsAt: direction }, { id: direction }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.event.count({ where }),
    ]);
  },

  /** Cancelled events included, so that people who follow a link learn what happened. */
  findPublic: (slug: string) =>
    db.event.findFirst({ where: { slug, status: { not: 'DRAFT' } }, select: managedSelect }),

  isRegistered: async (eventId: string, userId: string) =>
    (await db.eventRegistration.count({ where: { eventId, userId } })) > 0,

  listMine(userId: string, now: Date) {
    const mine = { registrations: { some: { userId } } };
    return db.$transaction([
      db.event.findMany({
        where: { ...mine, endsAt: { gt: now } },
        select: eventCardSelect,
        orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
      }),
      db.event.findMany({
        where: { ...mine, endsAt: { lte: now } },
        select: eventCardSelect,
        orderBy: [{ startsAt: 'desc' }, { id: 'desc' }],
        take: PAST_LIMIT,
      }),
    ]);
  },

  /**
   * Holds the event's row while `work` runs, so the last seat cannot be taken twice and an event
   * cannot change while someone registers. An error undoes everything.
   */
  edit: <T>(eventId: string, work: (editor: EventEditor) => Promise<T>) =>
    db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "Event" WHERE "id" = ${eventId}::uuid FOR UPDATE`;
      return work(createEventEditor(tx, eventId));
    }),

  listManaged({ search, status, page, pageSize }: ManagedEventQuery) {
    const where: Prisma.EventWhereInput = {
      status,
      title: search ? { contains: search, mode: 'insensitive' } : undefined,
    };
    return db.$transaction([
      db.event.findMany({
        where,
        select: {
          id: true,
          title: true,
          status: true,
          isDemo: true,
          startsAt: true,
          timeZone: true,
          capacity: true,
          ...registrationCount,
        },
        orderBy: [{ startsAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.event.count({ where }),
    ]);
  },

  find: (id: string) => db.event.findUnique({ where: { id }, select: managedSelect }),

  slugExists: async (slug: string) => (await db.event.count({ where: { slug } })) > 0,

  create: (input: EventInput, slug: string) =>
    db.event.create({ data: { ...input, slug }, select: managedSelect }),

  listRegistered: (eventId: string) =>
    db.user.findMany({
      where: { status: 'ACTIVE', eventRegistrations: { some: { eventId } } },
      select: { id: true, email: true, language: true },
    }),
});

export type EventsRepository = ReturnType<typeof createEventsRepository>;
