import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import express, { Router } from 'express';
import { handleNotFound } from '../../middleware/error-handler.ts';
import type { CareerPathsService } from '../career-paths/career-paths.service.ts';
import type { CoursesService } from '../courses/courses.service.ts';
import { renderMeta, resolvePage } from './page-meta.ts';

const PLACEHOLDER = '<!--server-meta-->';

interface SiteOptions {
  webDist: string;
  origin: string;
  courses: CoursesService;
  careerPaths: CareerPathsService;
}

/** Serves the built site, with the title, description and status of the requested page. */
export function createSiteRoutes({ webDist, origin, courses, careerPaths }: SiteOptions): Router {
  const template = readFileSync(join(webDist, 'index.html'), 'utf8');
  if (!template.includes(PLACEHOLDER)) throw new Error(`index.html has no ${PLACEHOLDER}`);

  const router = Router();
  // Asset names contain a content hash, so they can be cached forever.
  router.use('/assets', express.static(join(webDist, 'assets'), { immutable: true, maxAge: '1y' }));
  router.use('/assets', handleNotFound);
  // The raw template must not be served under its file name.
  router.get('/index.html', (_req, res) => res.redirect(301, '/'));
  router.use(express.static(webDist, { index: false }));

  router.get('/{*path}', async (req, res) => {
    const page = await resolvePage(req.path, courses, careerPaths);
    const meta = renderMeta(page, origin + req.path, origin);
    res
      .status(page.status)
      .set('Cache-Control', 'no-cache')
      .type('html')
      // A function, because "$" in a replacement string has a special meaning.
      .send(template.replace(PLACEHOLDER, () => meta));
  });

  return router;
}
