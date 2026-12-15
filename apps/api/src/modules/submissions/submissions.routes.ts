import { reviewSchema, submissionInputSchema, submissionListQuerySchema } from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { SubmissionsService } from './submissions.service.ts';

/** Below /lessons. */
export function createSubmissionRoutes(submissions: SubmissionsService): Router {
  const router = Router();

  router.put('/:id/submission', requireAuth, async (req, res) => {
    const input = submissionInputSchema.parse(req.body);
    await submissions.submit(currentUser(res).id, idParam(req.params.id, 'Assignment'), input);
    res.status(204).end();
  });

  return router;
}

export function createManageSubmissionRoutes(submissions: SubmissionsService): Router {
  const router = Router();
  router.use(requireRole('TEACHER', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await submissions.list(currentUser(res), submissionListQuerySchema.parse(req.query)));
  });

  router.get('/:id', async (req, res) => {
    res.json(await submissions.get(currentUser(res), idParam(req.params.id, 'Submission')));
  });

  router.post('/:id/review', async (req, res) => {
    const input = reviewSchema.parse(req.body);
    const id = idParam(req.params.id, 'Submission');
    res.json(await submissions.review(currentUser(res), id, input));
  });

  return router;
}
