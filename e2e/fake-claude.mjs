/**
 * Stands in for the Claude API in browser tests: it speaks the same protocol, but costs nothing and
 * always says the same. Never used outside the tests.
 */
import { createServer } from 'node:http';
import { env } from 'node:process';
import { setTimeout as wait } from 'node:timers/promises';

const usage = { input_tokens: 10, output_tokens: 1 };

const answers = {
  long: Array.from({ length: 200 }, (_, index) => `Step ${index + 1}. `),
  usual: [
    'Frontend is **what you see**. ',
    'Backend is what works behind it.\n\n',
    '- [See paths](/paths)',
  ],
};

createServer((req, res) => {
  let raw = '';
  req.on('data', (part) => (raw += part));
  req.on('end', async () => {
    if (req.method !== 'POST') {
      res.end('ok');
      return;
    }
    const question = JSON.parse(raw).messages.at(-1).content;
    const asked = typeof question === 'string' ? question : question.at(-1).text;
    if (asked.includes('FAIL')) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end('{"type":"error","error":{"type":"invalid_request_error","message":"test"}}');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    const send = (type, data) =>
      res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    const message = { id: 'msg', type: 'message', role: 'assistant', model: 'fake', content: [] };
    send('message_start', { message: { ...message, stop_reason: null, usage } });
    send('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
    for (const text of asked.includes('LONG') ? answers.long : answers.usual) {
      await wait(100);
      if (res.destroyed) return;
      send('content_block_delta', { index: 0, delta: { type: 'text_delta', text } });
    }
    send('content_block_stop', { index: 0 });
    send('message_delta', { delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 20 } });
    send('message_stop', {});
    res.end();
  });
}).listen(Number(env.PORT), '127.0.0.1');
