import {
  commentInputSchema,
  CONTENT_KINDS,
  noteInputSchema,
  paginationSchema,
  postInputSchema,
  postListQuerySchema,
  reportInputSchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { CreateRateLimit } from '../../middleware/rate-limit.ts';
import type { CommunityService } from './community.service.ts';

/**
 * What members write is for members: people tell personal things here, some of them are minors,
 * and nothing of it should end up in a search engine. Visitors only learn which boards exist.
 */
export function createCommunityRoutes(community: CommunityService, limit: CreateRateLimit): Router {
  const router = Router();
  const perHour = (name: string, max: number) =>
    limit({ name, windowMinutes: 60, limit: max, perUser: true });
  const postLimit = perHour('post', 20);
  const commentLimit = perHour('comment', 60);
  const likeLimit = perHour('like', 300);
  const reportLimit = perHour('report', 20);

  router.get('/topics', async (_req, res) => {
    res.json(await community.listTopics());
  });

  router.use(requireAuth);

  router.get('/posts', async (req, res) => {
    res.json(await community.list(currentUser(res).id, postListQuerySchema.parse(req.query)));
  });

  router.post('/posts', postLimit, async (req, res) => {
    const input = postInputSchema.parse(req.body);
    res.status(201).json(await community.createPost(currentUser(res).id, input));
  });

  router.get('/posts/:id', async (req, res) => {
    res.json(await community.getPost(currentUser(res).id, idParam(req.params.id, 'Post')));
  });

  router.patch('/posts/:id', async (req, res) => {
    const input = postInputSchema.parse(req.body);
    const postId = idParam(req.params.id, 'Post');
    res.json(await community.updatePost(currentUser(res).id, postId, input));
  });

  router.delete('/posts/:id', async (req, res) => {
    await community.removePost(currentUser(res).id, idParam(req.params.id, 'Post'));
    res.status(204).end();
  });

  router.get('/posts/:id/comments', async (req, res) => {
    const postId = idParam(req.params.id, 'Post');
    const range = paginationSchema.parse(req.query);
    res.json(await community.listComments(currentUser(res).id, postId, range));
  });

  router.post('/posts/:id/comments', commentLimit, async (req, res) => {
    const postId = idParam(req.params.id, 'Post');
    const input = commentInputSchema.parse(req.body);
    res.status(201).json(await community.createComment(currentUser(res).id, postId, input));
  });

  router.delete('/comments/:id', async (req, res) => {
    await community.removeComment(currentUser(res).id, idParam(req.params.id, 'Comment'));
    res.status(204).end();
  });

  for (const kind of CONTENT_KINDS) {
    router.put(`/${kind}/:id/like`, likeLimit, async (req, res) => {
      await community.like(currentUser(res).id, kind, idParam(req.params.id, 'Post'));
      res.status(204).end();
    });
    router.delete(`/${kind}/:id/like`, async (req, res) => {
      await community.unlike(currentUser(res).id, kind, idParam(req.params.id, 'Post'));
      res.status(204).end();
    });
  }

  router.get('/books/:bookId/notes', async (req, res) => {
    const bookId = idParam(req.params.bookId, 'Book');
    const range = paginationSchema.parse(req.query);
    res.json(await community.listNotes(currentUser(res).id, bookId, range));
  });

  router.post('/books/:bookId/notes', postLimit, async (req, res) => {
    const bookId = idParam(req.params.bookId, 'Book');
    const input = noteInputSchema.parse(req.body);
    res.status(201).json(await community.createNote(currentUser(res).id, bookId, input));
  });

  router.post('/reports', reportLimit, async (req, res) => {
    await community.report(currentUser(res).id, reportInputSchema.parse(req.body));
    res.status(204).end();
  });

  router.get('/members/:id', async (req, res) => {
    res.json(await community.getMember(currentUser(res).id, idParam(req.params.id, 'Member')));
  });

  router.get('/members/:id/posts', async (req, res) => {
    const memberId = idParam(req.params.id, 'Member');
    const range = paginationSchema.parse(req.query);
    res.json(await community.listByMember(currentUser(res).id, memberId, range));
  });

  return router;
}

export function createMyPostRoutes(community: CommunityService): Router {
  const router = Router();
  router.use(requireAuth);
  router.get('/', async (req, res) => {
    res.json(await community.listMine(currentUser(res).id, paginationSchema.parse(req.query)));
  });
  return router;
}
