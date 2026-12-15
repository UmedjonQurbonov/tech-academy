import {
  cohortApplicationSchema,
  cohortDecisionSchema,
  cohortInputSchema,
  cohortStatusSchema,
  managedCohortQuerySchema,
  newCohortSchema,
  paginationSchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { CohortsService } from './cohorts.service.ts';

export function createCohortRoutes(cohorts: CohortsService): Router {
  const router = Router();
  router.use(requireAuth);

  router.post('/:id/application', async (req, res) => {
    const input = cohortApplicationSchema.parse(req.body);
    await cohorts.apply(currentUser(res).id, idParam(req.params.id, 'Cohort'), input);
    res.status(204).end();
  });

  router.delete('/:id/application', async (req, res) => {
    await cohorts.withdraw(currentUser(res).id, idParam(req.params.id, 'Cohort'));
    res.status(204).end();
  });

  return router;
}

export function createMyCohortRoutes(cohorts: CohortsService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await cohorts.listMine(currentUser(res).id));
  });

  return router;
}

/** Every change answers with the whole updated cohort. */
export function createManageCohortRoutes(cohorts: CohortsService): Router {
  const router = Router();
  router.use(requireRole('TEACHER', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(
      await cohorts.listManaged(currentUser(res), managedCohortQuerySchema.parse(req.query)),
    );
  });

  router.post('/', async (req, res) => {
    const input = newCohortSchema.parse(req.body);
    res.status(201).json(await cohorts.create(currentUser(res), input));
  });

  router.get('/pending', async (_req, res) => {
    res.json({ count: await cohorts.countPending(currentUser(res)) });
  });

  router.get('/:id', async (req, res) => {
    res.json(await cohorts.getManaged(currentUser(res), idParam(req.params.id, 'Cohort')));
  });

  router.patch('/:id', async (req, res) => {
    const input = cohortInputSchema.parse(req.body);
    res.json(await cohorts.update(currentUser(res), idParam(req.params.id, 'Cohort'), input));
  });

  router.delete('/:id', async (req, res) => {
    await cohorts.remove(currentUser(res), idParam(req.params.id, 'Cohort'));
    res.status(204).end();
  });

  router.post('/:id/status', async (req, res) => {
    const { status } = cohortStatusSchema.parse(req.body);
    res.json(await cohorts.setStatus(currentUser(res), idParam(req.params.id, 'Cohort'), status));
  });

  router.get('/:id/applications', async (req, res) => {
    const query = paginationSchema.parse(req.query);
    const cohortId = idParam(req.params.id, 'Cohort');
    res.json(await cohorts.listApplications(currentUser(res), cohortId, query));
  });

  router.post('/:id/applications/:applicationId/decision', async (req, res) => {
    const { status } = cohortDecisionSchema.parse(req.body);
    const cohortId = idParam(req.params.id, 'Cohort');
    const applicationId = idParam(req.params.applicationId, 'Application');
    res.json(await cohorts.decide(currentUser(res), cohortId, applicationId, status));
  });

  return router;
}
