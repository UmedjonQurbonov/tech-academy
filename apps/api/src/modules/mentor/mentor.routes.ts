import type { MentorEvent } from '@wta/shared';
import { mentorMessageSchema, mentorSettingsSchema } from '@wta/shared';
import type { Request, Response } from 'express';
import { Router } from 'express';
import type { KeepAlive } from '../../lib/keep-alive.ts';
import { idParam } from '../../lib/params.ts';
import { currentUser, requireAuth } from '../../middleware/auth.ts';
import type { MentorService } from './mentor.service.ts';

export function createMentorRoutes(mentor: MentorService, keepAlive: KeepAlive): Router {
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
          if (res.writableEnded) return;
          const stopping = mentor.stop(id).catch((error: unknown) => {
            req.log.error({ err: error }, 'Aira was not stopped');
          });
          keepAlive(stopping);
        });
      }
      if (!res.destroyed) res.write(`data: ${JSON.stringify(event)}\n\n`);
    };
    try {
      const answering = mentor.answer(id, conversationId, content, emit);
      // What was written before the page was closed is still saved.
      keepAlive(answering.catch(() => undefined));
      await answering;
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

  router.post('/stop', async (_req, res) => {
    await mentor.stop(currentUser(res).id);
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
