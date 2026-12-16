import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { currentPathSlug } from '@wta/shared';
import express, { Router } from 'express';
import { handleNotFound } from '../../middleware/error-handler.ts';
import type { PageSources } from './page-meta.ts';
import { renderMeta, resolvePage } from './page-meta.ts';

const PLACEHOLDER = '<!--server-meta-->';

interface SiteOptions extends PageSources {
  webDist: string;
  origin: string;
}

/** Serves the built site, with the title, description and status of the requested page. */
export function createSiteRoutes({ webDist, origin, ...sources }: SiteOptions): Router {
  const template = readFileSync(join(webDist, 'index.html'), 'utf8');
  if (!template.includes(PLACEHOLDER)) throw new Error(`index.html has no ${PLACEHOLDER}`);

  const router = Router();
  // Asset names contain a content hash, so they can be cached forever.
  router.use('/assets', express.static(join(webDist, 'assets'), { immutable: true, maxAge: '1y' }));
  router.use('/assets', handleNotFound);
  // The raw template must not be served under its file name.
  router.get('/index.html', (_req, res) => res.redirect(301, '/'));
  router.use(express.static(webDist, { index: false }));

  router.get('/paths/:slug', (req, res, next) => {
    const current = currentPathSlug(req.params.slug);
    if (current === req.params.slug) next();
    else res.redirect(301, `/paths/${current}`);
  });

  router.get('/{*path}', async (req, res) => {
    const page = await resolvePage(req.path, sources);
    const meta = renderMeta(page, origin + req.path, origin);
    // The same for everybody, so the CDN of Vercel may keep it briefly. Others ignore the header.
    if (page.status === 200) {
      res.set('Vercel-CDN-Cache-Control', 'max-age=60, stale-while-revalidate=300');
    }
    res
      .status(page.status)
      .set('Cache-Control', 'no-cache')
      .type('html')
      // A function, because "$" in a replacement string has a special meaning.
      .send(template.replace(PLACEHOLDER, () => meta));
  });

  return router;
}
