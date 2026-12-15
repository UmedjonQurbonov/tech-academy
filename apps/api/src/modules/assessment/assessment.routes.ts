import { answerSchema, previewSchema, startAttemptSchema } from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { AssessmentService } from './assessment.service.ts';

export function createAssessmentRoutes(assessment: AssessmentService): Router {
  const router = Router();

  router.get('/questions', (_req, res) => {
    res.json(assessment.questions);
  });

  router.get('/example', async (_req, res) => {
    res.json(await assessment.example());
  });

  router.post('/preview', async (req, res) => {
    res.json(await assessment.preview(previewSchema.parse(req.body).answers));
  });

  router.use(requireAuth);

  router.post('/attempts', async (req, res) => {
    const { answers } = startAttemptSchema.parse(req.body ?? {});
    res.json(await assessment.start(currentUser(res).id, answers));
  });

  router.post('/attempts/:id/answers', async (req, res) => {
    const attemptId = idParam(req.params.id, 'Assessment');
    await assessment.saveAnswer(currentUser(res).id, attemptId, answerSchema.parse(req.body));
    res.status(204).end();
  });

  router.post('/attempts/:id/complete', async (req, res) => {
    await assessment.complete(currentUser(res).id, idParam(req.params.id, 'Assessment'));
    res.status(204).end();
  });

  router.get('/results', async (_req, res) => {
    res.json(await assessment.overview(currentUser(res).id));
  });

  router.get('/results/:id', async (req, res) => {
    res.json(await assessment.getResult(currentUser(res).id, idParam(req.params.id, 'Result')));
  });

  return router;
}
