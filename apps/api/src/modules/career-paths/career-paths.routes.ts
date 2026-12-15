import { Router } from 'express';
import type { CareerPathsService } from './career-paths.service.ts';

export function createCareerPathRoutes(paths: CareerPathsService): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await paths.list());
  });

  router.get('/:slug', async (req, res) => {
    res.json(await paths.get(req.params.slug));
  });

  return router;
}
