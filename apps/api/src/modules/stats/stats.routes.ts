import { Router } from 'express';
import { requireRole } from '../../middleware/auth.ts';
import type { StatsService } from './stats.service.ts';

export function createStatsRoutes(stats: StatsService): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));
  router.get('/', async (_req, res) => {
    res.json(await stats.get());
  });
  return router;
}
