import type { MentorEvent } from '@wta/shared';
import { mentorMessageSchema, mentorSettingsSchema } from '@wta/shared';
import type { Request, Response } from 'express';
import { Router } from 'express';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { MentorService } from './mentor.service.ts';

export function createMentorRoutes(mentor: MentorService): Router {
  const router = Router();
  router.use(requireAuth);

  /** Sends the answer as server-sent events while it is being written. */
  async function answer(req: Request, res: Response, conversationId?: string) {
    const { id } = currentUser(res);
    const { content } = mentorMessageSchema.parse(req.body);
    const emit = (event: MentorEvent) => {
      if (!res.headersSent) {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          // Asks nginx not to hold the answer back until it is complete.
          'X-Accel-Buffering': 'no',
        });
        // The page was closed, so nobody reads the rest.
        res.on('close', () => {
          if (!res.writableEnded) mentor.stop(id);
        });
      }
      if (!res.destroyed) res.write(`data: ${JSON.stringify(event)}\n\n`);
    };
    try {
      await mentor.answer(id, conversationId, content, emit);
    } catch (error) {
      if (!res.headersSent) throw error;
      req.log.error({ err: error }, 'Unhandled error');
      emit({ type: 'error', message: 'Something went wrong on our side. Try again.' });
    }
    res.end();
  }

  router.get('/', async (_req, res) => {
    res.json(await mentor.overview(currentUser(res).id));
  });

  router.put('/settings', async (req, res) => {
    await mentor.saveSettings(currentUser(res).id, mentorSettingsSchema.parse(req.body));
    res.status(204).end();
  });

  router.delete('/settings', async (_req, res) => {
    await mentor.forget(currentUser(res).id);
    res.status(204).end();
  });

  router.post('/stop', (_req, res) => {
    mentor.stop(currentUser(res).id);
    res.status(204).end();
  });

  router.post('/conversations', (req, res) => answer(req, res));

  router.get('/conversations/:id', async (req, res) => {
    const id = idParam(req.params.id, 'Conversation');
    res.json(await mentor.getConversation(currentUser(res).id, id));
  });

  router.delete('/conversations/:id', async (req, res) => {
    const id = idParam(req.params.id, 'Conversation');
    await mentor.deleteConversation(currentUser(res).id, id);
    res.status(204).end();
  });

  router.post('/conversations/:id/messages', (req, res) =>
    answer(req, res, idParam(req.params.id, 'Conversation')),
  );

  return router;
}
