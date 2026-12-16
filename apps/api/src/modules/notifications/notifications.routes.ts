import { paginationSchema } from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { NotificationsService } from './notifications.service.ts';

export function createNotificationRoutes(notifications: NotificationsService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (req, res) => {
    const range = paginationSchema.parse(req.query);
    res.json(await notifications.list(currentUser(res).id, range));
  });

  router.post('/read', async (_req, res) => {
    await notifications.markRead(currentUser(res).id);
    res.status(204).end();
  });

  router.post('/:id/read', async (req, res) => {
    await notifications.markRead(currentUser(res).id, idParam(req.params.id, 'Notification'));
    res.status(204).end();
  });

  return router;
}
