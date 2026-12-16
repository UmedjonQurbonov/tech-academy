import type { SessionResponse } from '@wta/shared';
import {
  communityProfileSchema,
  languageSchema,
  teacherProfileSchema,
  updateProfileSchema,
  updateUserAccessSchema,
  userListQuerySchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { UsersService } from './users.service.ts';

/** Routes under /me act on the session's own user: there is no id for a client to tamper with. */
export function createMeRoutes(users: UsersService): Router {
  const router = Router();
  router.use(requireAuth);

  router.patch('/profile', async (req, res) => {
    const input = updateProfileSchema.parse(req.body);
    const body: SessionResponse = { user: await users.updateProfile(currentUser(res).id, input) };
    res.json(body);
  });

  router.patch('/language', async (req, res) => {
    const input = languageSchema.parse(req.body);
    const body: SessionResponse = { user: await users.setLanguage(currentUser(res).id, input) };
    res.json(body);
  });

  router.patch('/teacher-profile', requireRole('TEACHER', 'ADMIN'), async (req, res) => {
    const input = teacherProfileSchema.parse(req.body);
    const user = await users.updatePublicProfile(currentUser(res).id, input);
    const body: SessionResponse = { user };
    res.json(body);
  });

  router.patch('/community-profile', async (req, res) => {
    const input = communityProfileSchema.parse(req.body);
    const user = await users.updatePublicProfile(currentUser(res).id, input);
    const body: SessionResponse = { user };
    res.json(body);
  });

  return router;
}

export function createAdminUserRoutes(users: UsersService): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await users.listUsers(userListQuerySchema.parse(req.query)));
  });

  router.patch('/:id', async (req, res) => {
    const input = updateUserAccessSchema.parse(req.body);
    const userId = idParam(req.params.id, 'User');
    res.json(await users.updateAccess(currentUser(res).id, userId, input));
  });

  return router;
}
