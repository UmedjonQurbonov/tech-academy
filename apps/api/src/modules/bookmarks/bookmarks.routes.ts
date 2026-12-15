import { BOOKMARK_KINDS } from '@wta/shared';
import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.ts';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { BookmarksService } from './bookmarks.service.ts';

function kindParam(value: unknown) {
  const result = z.enum(BOOKMARK_KINDS).safeParse(value);
  if (!result.success) throw notFound('Page');
  return result.data;
}

export function createBookmarkRoutes(bookmarks: BookmarksService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await bookmarks.list(currentUser(res).id));
  });

  router.put('/:kind/:id', async (req, res) => {
    const id = idParam(req.params.id, 'Page');
    await bookmarks.add(currentUser(res).id, kindParam(req.params.kind), id);
    res.status(204).end();
  });

  router.delete('/:kind/:id', async (req, res) => {
    const id = idParam(req.params.id, 'Page');
    await bookmarks.remove(currentUser(res).id, kindParam(req.params.kind), id);
    res.status(204).end();
  });

  return router;
}
