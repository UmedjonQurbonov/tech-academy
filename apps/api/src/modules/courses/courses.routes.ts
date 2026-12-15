import { courseListQuerySchema } from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { CoursesService } from './courses.service.ts';

export function createCourseRoutes(courses: CoursesService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await courses.list(courseListQuerySchema.parse(req.query)));
  });

  router.get('/:slug', async (req, res) => {
    res.json(await courses.getPublished(req.params.slug, res.locals.user?.id));
  });

  router.post('/:id/enroll', requireAuth, async (req, res) => {
    await courses.enroll(currentUser(res).id, idParam(req.params.id, 'Course'));
    res.status(204).end();
  });

  router.get('/:id/lessons/:lessonId', requireAuth, async (req, res) => {
    const courseId = idParam(req.params.id, 'Course');
    const lessonId = idParam(req.params.lessonId, 'Lesson');
    res.json(await courses.getLesson(currentUser(res).id, courseId, lessonId));
  });

  return router;
}

export function createLessonRoutes(courses: CoursesService): Router {
  const router = Router();
  router.use(requireAuth);

  router.post('/:id/complete', async (req, res) => {
    const lessonId = idParam(req.params.id, 'Lesson');
    await courses.setLessonCompleted(currentUser(res).id, lessonId, true);
    res.status(204).end();
  });

  router.delete('/:id/complete', async (req, res) => {
    const lessonId = idParam(req.params.id, 'Lesson');
    await courses.setLessonCompleted(currentUser(res).id, lessonId, false);
    res.status(204).end();
  });

  return router;
}

export function createMyCourseRoutes(courses: CoursesService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await courses.listMine(currentUser(res).id));
  });

  router.get('/:id', async (req, res) => {
    const courseId = idParam(req.params.id, 'Course');
    res.json(await courses.getLearning(currentUser(res).id, courseId));
  });

  return router;
}
