import type { NotificationType } from '@wta/shared';
import { NOTIFICATION_KEEP_DAYS } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';

const DAY_MS = 86_400_000;
/** A day and an hour: on Vercel the check runs once a day, up to an hour late. */
const REMIND_AHEAD_MS = DAY_MS + 3_600_000;

export interface Notice {
  type: NotificationType;
  subject: string;
  link: string;
}

export const createNotificationsRepository = (db: Db) => ({
  /** An unread notice about the same thing is replaced, so ten comments do not make ten lines. */
  add: (userIds: string[], notice: Notice) =>
    db.$transaction([
      db.notification.deleteMany({
        where: { userId: { in: userIds }, readAt: null, ...notice },
      }),
      db.notification.createMany({ data: userIds.map((userId) => ({ ...notice, userId })) }),
    ]),

  list: (userId: string, { page, pageSize }: { page: number; pageSize: number }) =>
    db.$transaction([
      db.notification.findMany({
        where: { userId },
        omit: { userId: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.notification.count({ where: { userId } }),
      db.notification.count({ where: { userId, readAt: null } }),
    ]),

  /** Without an id, all of them. Someone else's id changes nothing. */
  markRead: (userId: string, id?: string) =>
    db.notification.updateMany({
      where: { userId, id, readAt: null },
      data: { readAt: new Date() },
    }),

  deleteOld: () =>
    db.notification.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - NOTIFICATION_KEEP_DAYS * DAY_MS) } },
    }),

  /**
   * Reminds people of events that start within about a day. Marking the event in the same transaction
   * means that nobody is reminded twice.
   */
  remindOfEvents: () =>
    db.$transaction(async (tx) => {
      const now = new Date();
      const events = await tx.event.updateManyAndReturn({
        where: {
          status: 'PUBLISHED',
          remindedAt: null,
          startsAt: { gt: now, lt: new Date(now.getTime() + REMIND_AHEAD_MS) },
        },
        data: { remindedAt: now },
        select: { id: true, slug: true, title: true },
      });
      for (const { id, slug, title } of events) {
        const people = await tx.eventRegistration.findMany({
          where: { eventId: id },
          select: { userId: true },
        });
        await tx.notification.createMany({
          data: people.map(({ userId }) => ({
            userId,
            type: 'EVENT_SOON' as const,
            subject: title,
            link: `/events/${slug}`,
          })),
        });
      }
    }),
});

export type NotificationsRepository = ReturnType<typeof createNotificationsRepository>;
