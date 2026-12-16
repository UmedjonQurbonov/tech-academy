// The whole API and the HTML of every page, as one Vercel Function. scripts/vercel-build.mjs
// builds the imported file from apps/api/src/vercel.ts.
import app from '../apps/api/dist/vercel.js';

/** Vercel puts its own versions of these on every request, which would hide those of Express. */
const helpers = {
  req: ['query', 'cookies', 'body'],
  res: ['status', 'send', 'json', 'redirect'],
};

export default function handle(req, res) {
  for (const name of helpers.req) Reflect.deleteProperty(req, name);
  for (const name of helpers.res) Reflect.deleteProperty(res, name);
  app(req, res);
}
