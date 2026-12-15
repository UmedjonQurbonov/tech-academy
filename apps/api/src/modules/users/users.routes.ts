import type { SessionResponse } from '@wta/shared';
import { paginationSchema, updateProfileSchema } from '@wta/shared';
import { Router } from 'express';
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

  return router;
}

export function createAdminUserRoutes(users: UsersService): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));

  router.get('/', async (req, res) => {
    const { page, pageSize } = paginationSchema.parse(req.query);
    res.json(await users.listUsers(page, pageSize));
  });

  return router;
}
