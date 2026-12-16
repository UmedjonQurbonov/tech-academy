import type { NotificationPage } from '@wta/shared';
import type { Logger } from '../../lib/logger.ts';
import type { Notice, NotificationsRepository } from './notifications.repository.ts';

export function createNotificationsService(repository: NotificationsRepository, logger: Logger) {
  return {
    /** Never fails: what happened has happened, even if somebody is not told about it. */
    notify: async (userIds: string[], notice: Notice): Promise<void> => {
      if (userIds.length === 0) return;
      await repository.add(userIds, notice).catch((err: unknown) => {
        logger.error({ err, type: notice.type }, 'Notification not saved');
      });
    },

    async list(
      userId: string,
      range: { page: number; pageSize: number },
    ): Promise<NotificationPage> {
      const [rows, total, unread] = await repository.list(userId, range);
      const items = rows.map(({ readAt, createdAt, ...row }) => ({
        ...row,
        isRead: readAt !== null,
        createdAt: createdAt.toISOString(),
      }));
      return { items, ...range, total, unread };
    },

    async markRead(userId: string, id?: string): Promise<void> {
      await repository.markRead(userId, id);
    },
  };
}

export type NotificationsService = ReturnType<typeof createNotificationsService>;
export type Notify = NotificationsService['notify'];
