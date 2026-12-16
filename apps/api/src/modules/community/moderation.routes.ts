import { reportDecisionSchema, reportListQuerySchema } from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireRole } from '../../middleware/auth.ts';
import type { ModerationService } from './moderation.service.ts';

export function createModerationRoutes(moderation: ModerationService): Router {
  const router = Router();
  router.use(requireRole('MODERATOR', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await moderation.list(reportListQuerySchema.parse(req.query)));
  });

  router.post('/:id/decision', async (req, res) => {
    const input = reportDecisionSchema.parse(req.body);
    await moderation.decide(currentUser(res), idParam(req.params.id, 'Report'), input);
    res.status(204).end();
  });

  router.post('/:id/restore', async (req, res) => {
    await moderation.restore(currentUser(res), idParam(req.params.id, 'Report'));
    res.status(204).end();
  });

  return router;
}
