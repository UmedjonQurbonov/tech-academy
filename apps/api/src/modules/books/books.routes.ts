import {
  bookCollectionInputSchema,
  bookInputSchema,
  bookListQuerySchema,
  bookPickSchema,
  bookStatusSchema,
  managedBookQuerySchema,
  monthParamSchema,
  readingInputSchema,
} from '@wta/shared';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth, requireRole } from '../../middleware/auth.ts';
import type { BooksService } from './books.service.ts';

export function createBookRoutes(books: BooksService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await books.list(bookListQuerySchema.parse(req.query)));
  });

  router.get('/:slug', async (req, res) => {
    res.json(await books.getPublished(req.params.slug, res.locals.user?.id));
  });

  return router;
}

export function createReadingRoomRoutes(books: BooksService): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(await books.getRoom());
  });
  return router;
}

export function createMyReadingRoutes(books: BooksService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await books.listReadings(currentUser(res).id));
  });

  router.put('/:bookId', async (req, res) => {
    const input = readingInputSchema.parse(req.body);
    const bookId = idParam(req.params.bookId, 'Book');
    res.json(await books.saveReading(currentUser(res).id, bookId, input));
  });

  router.delete('/:bookId', async (req, res) => {
    await books.removeReading(currentUser(res).id, idParam(req.params.bookId, 'Book'));
    res.status(204).end();
  });

  return router;
}

export function createManageBookRoutes(books: BooksService): Router {
  const router = Router();
  router.use(requireRole('MODERATOR', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await books.listManaged(managedBookQuerySchema.parse(req.query)));
  });

  router.post('/', async (req, res) => {
    res.status(201).json(await books.create(bookInputSchema.parse(req.body)));
  });

  router.get('/picks', async (_req, res) => {
    res.json(await books.listPicks());
  });

  router.put('/picks', async (req, res) => {
    await books.savePick(bookPickSchema.parse(req.body));
    res.status(204).end();
  });

  router.delete('/picks/:month', async (req, res) => {
    await books.removePick(monthParamSchema.parse(req.params.month));
    res.status(204).end();
  });

  router.get('/:id', async (req, res) => {
    res.json(await books.getManaged(idParam(req.params.id, 'Book')));
  });

  router.patch('/:id', async (req, res) => {
    const input = bookInputSchema.parse(req.body);
    res.json(await books.update(idParam(req.params.id, 'Book'), input));
  });

  router.post('/:id/status', async (req, res) => {
    const { status } = bookStatusSchema.parse(req.body);
    res.json(await books.setStatus(idParam(req.params.id, 'Book'), status));
  });

  router.delete('/:id', async (req, res) => {
    await books.remove(idParam(req.params.id, 'Book'));
    res.status(204).end();
  });

  return router;
}

export function createManageCollectionRoutes(books: BooksService): Router {
  const router = Router();
  router.use(requireRole('MODERATOR', 'ADMIN'));

  router.get('/', async (req, res) => {
    res.json(await books.listManagedCollections(managedBookQuerySchema.parse(req.query)));
  });

  router.post('/', async (req, res) => {
    const input = bookCollectionInputSchema.parse(req.body);
    res.status(201).json(await books.createCollection(input));
  });

  router.get('/:id', async (req, res) => {
    res.json(await books.getManagedCollection(idParam(req.params.id, 'Reading list')));
  });

  router.patch('/:id', async (req, res) => {
    const input = bookCollectionInputSchema.parse(req.body);
    res.json(await books.updateCollection(idParam(req.params.id, 'Reading list'), input));
  });

  router.delete('/:id', async (req, res) => {
    await books.removeCollection(idParam(req.params.id, 'Reading list'));
    res.status(204).end();
  });

  return router;
}
