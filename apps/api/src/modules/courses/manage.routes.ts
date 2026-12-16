import {
  courseInputSchema,
  courseStatusSchema,
  courseTeacherSchema,
  lessonInputSchema,
  managedCourseQuerySchema,
  moduleInputSchema,
  orderSchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireRole } from '../../middleware/auth.ts';
import type { ManageService } from './manage.service.ts';

/** Every change answers with the whole updated course, so the editor never shows stale parts. */
export function createManageCourseRoutes(manage: ManageService): Router {
  const router = Router();
  router.use(requireRole('TEACHER', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await manage.list(currentUser(res), managedCourseQuerySchema.parse(req.query)));
  });

  router.post('/', async (req, res) => {
    const input = courseInputSchema.parse(req.body);
    res.status(201).json(await manage.create(currentUser(res), input));
  });

  router.get('/:id', async (req, res) => {
    res.json(await manage.get(currentUser(res), idParam(req.params.id, 'Course')));
  });

  router.patch('/:id', async (req, res) => {
    const input = courseInputSchema.parse(req.body);
    res.json(await manage.update(currentUser(res), idParam(req.params.id, 'Course'), input));
  });

  router.delete('/:id', async (req, res) => {
    await manage.remove(currentUser(res), idParam(req.params.id, 'Course'));
    res.status(204).end();
  });

  router.post('/:id/status', async (req, res) => {
    const { status } = courseStatusSchema.parse(req.body);
    res.json(await manage.setStatus(currentUser(res), idParam(req.params.id, 'Course'), status));
  });

  router.post('/:id/teacher', requireRole('ADMIN'), async (req, res) => {
    const { email } = courseTeacherSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    res.json(await manage.handOver(currentUser(res), courseId, email));
  });

  router.post('/:id/modules', async (req, res) => {
    const { title } = moduleInputSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    res.status(201).json(await manage.addModule(currentUser(res), courseId, title));
  });

  router.put('/:id/modules/order', async (req, res) => {
    const { ids } = orderSchema.parse(req.body);
    res.json(await manage.orderModules(currentUser(res), idParam(req.params.id, 'Course'), ids));
  });

  router.patch('/:id/modules/:moduleId', async (req, res) => {
    const { title } = moduleInputSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    const moduleId = idParam(req.params.moduleId, 'Module');
    res.json(await manage.renameModule(currentUser(res), courseId, moduleId, title));
  });

  router.delete('/:id/modules/:moduleId', async (req, res) => {
    const courseId = idParam(req.params.id, 'Course');
    const moduleId = idParam(req.params.moduleId, 'Module');
    res.json(await manage.removeModule(currentUser(res), courseId, moduleId));
  });

  router.post('/:id/modules/:moduleId/lessons', async (req, res) => {
    const input = lessonInputSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    const moduleId = idParam(req.params.moduleId, 'Module');
    res.status(201).json(await manage.addLesson(currentUser(res), courseId, moduleId, input));
  });

  router.put('/:id/modules/:moduleId/lessons/order', async (req, res) => {
    const { ids } = orderSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    const moduleId = idParam(req.params.moduleId, 'Module');
    res.json(await manage.orderLessons(currentUser(res), courseId, moduleId, ids));
  });

  router.get('/:id/lessons/:lessonId', async (req, res) => {
    const courseId = idParam(req.params.id, 'Course');
    const lessonId = idParam(req.params.lessonId, 'Lesson');
    res.json(await manage.getLesson(currentUser(res), courseId, lessonId));
  });

  router.patch('/:id/lessons/:lessonId', async (req, res) => {
    const input = lessonInputSchema.parse(req.body);
    const courseId = idParam(req.params.id, 'Course');
    const lessonId = idParam(req.params.lessonId, 'Lesson');
    res.json(await manage.updateLesson(currentUser(res), courseId, lessonId, input));
  });

  router.delete('/:id/lessons/:lessonId', async (req, res) => {
    const courseId = idParam(req.params.id, 'Course');
    const lessonId = idParam(req.params.lessonId, 'Lesson');
    res.json(await manage.removeLesson(currentUser(res), courseId, lessonId));
  });

  return router;
}
