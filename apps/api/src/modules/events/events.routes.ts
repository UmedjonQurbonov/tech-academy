import {
  eventInputSchema,
  eventListQuerySchema,
  eventStatusSchema,
  managedEventQuerySchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { EventsService } from './events.service.ts';

export function createEventRoutes(events: EventsService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await events.list(eventListQuerySchema.parse(req.query)));
  });

  router.get('/:slug', async (req, res) => {
    res.json(await events.getPublic(req.params.slug, res.locals.user?.id));
  });

  router.post('/:id/register', requireAuth, async (req, res) => {
    await events.register(currentUser(res).id, idParam(req.params.id, 'Event'));
    res.status(204).end();
  });

  router.delete('/:id/register', requireAuth, async (req, res) => {
    await events.unregister(currentUser(res).id, idParam(req.params.id, 'Event'));
    res.status(204).end();
  });

  return router;
}

export function createMyEventRoutes(events: EventsService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await events.listMine(currentUser(res).id));
  });

  return router;
}

export function createManageEventRoutes(events: EventsService): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await events.listManaged(managedEventQuerySchema.parse(req.query)));
  });

  router.post('/', async (req, res) => {
    res.status(201).json(await events.create(eventInputSchema.parse(req.body)));
  });

  router.get('/:id', async (req, res) => {
    res.json(await events.getManaged(idParam(req.params.id, 'Event')));
  });

  router.patch('/:id', async (req, res) => {
    const input = eventInputSchema.parse(req.body);
    res.json(await events.update(idParam(req.params.id, 'Event'), input));
  });

  router.post('/:id/status', async (req, res) => {
    const { status } = eventStatusSchema.parse(req.body);
    const id = idParam(req.params.id, 'Event');
    res.json(await (status === 'PUBLISHED' ? events.publish(id) : events.cancel(id)));
  });

  router.delete('/:id', async (req, res) => {
    await events.remove(idParam(req.params.id, 'Event'));
    res.status(204).end();
  });

  return router;
}
