import {
  jobApplicationSchema,
  jobInputSchema,
  jobListQuerySchema,
  jobStatusSchema,
  managedJobQuerySchema,
  paginationSchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { JobsService } from './jobs.service.ts';

export function createJobRoutes(jobs: JobsService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await jobs.list(jobListQuerySchema.parse(req.query)));
  });

  router.get('/:slug', async (req, res) => {
    res.json(await jobs.getPublic(req.params.slug, res.locals.user?.id));
  });

  router.post('/:id/application', requireAuth, async (req, res) => {
    const input = jobApplicationSchema.parse(req.body);
    await jobs.apply(currentUser(res).id, idParam(req.params.id, 'Job'), input);
    res.status(204).end();
  });

  router.delete('/:id/application', requireAuth, async (req, res) => {
    await jobs.withdraw(currentUser(res).id, idParam(req.params.id, 'Job'));
    res.status(204).end();
  });

  return router;
}

export function createMyApplicationRoutes(jobs: JobsService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await jobs.listMine(currentUser(res).id));
  });

  return router;
}

export function createManageJobRoutes(jobs: JobsService): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await jobs.listManaged(managedJobQuerySchema.parse(req.query)));
  });

  router.post('/', async (req, res) => {
    res.status(201).json(await jobs.create(jobInputSchema.parse(req.body)));
  });

  router.get('/:id', async (req, res) => {
    res.json(await jobs.getManaged(idParam(req.params.id, 'Job')));
  });

  router.patch('/:id', async (req, res) => {
    const input = jobInputSchema.parse(req.body);
    res.json(await jobs.update(idParam(req.params.id, 'Job'), input));
  });

  router.post('/:id/status', async (req, res) => {
    const { status } = jobStatusSchema.parse(req.body);
    res.json(await jobs.setStatus(idParam(req.params.id, 'Job'), status));
  });

  router.delete('/:id', async (req, res) => {
    await jobs.remove(idParam(req.params.id, 'Job'));
    res.status(204).end();
  });

  router.get('/:id/applications', async (req, res) => {
    const query = paginationSchema.parse(req.query);
    res.json(await jobs.listApplications(idParam(req.params.id, 'Job'), query));
  });

  return router;
}
