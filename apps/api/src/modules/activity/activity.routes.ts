import type { Activity } from '@wta/shared';
import { Router } from 'express';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { ActivityRepository } from './activity.repository.ts';

/** There are no rules to apply between the request and the queries, so there is no service. */
export function createActivityRoutes(repository: ActivityRepository): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    const { id } = currentUser(res);
    const [studyDays, recent] = await Promise.all([
      repository.countStudyDays(id),
      repository.listRecent(id),
    ]);
    const body: Activity = { studyDays, recent };
    res.json(body);
  });

  return router;
}
