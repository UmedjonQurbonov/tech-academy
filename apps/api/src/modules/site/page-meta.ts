import type { PageInfo } from '@wta/shared';
import { pageTitle, PUBLIC_PAGES, SITE_NAME } from '@wta/shared';
import { AppError } from '../../lib/errors.ts';
import type { CareerPathsService } from '../career-paths/career-paths.service.ts';
import type { CoursesService } from '../courses/courses.service.ts';

export interface ResolvedPage {
  status: 200 | 404;
  /** Absent for pages that search engines should not index. */
  info?: PageInfo;
}

const NOT_FOUND: ResolvedPage = { status: 404 };

const isPublicPage = (path: string): path is keyof typeof PUBLIC_PAGES =>
  Object.hasOwn(PUBLIC_PAGES, path);

async function unlessMissing(load: () => Promise<PageInfo>): Promise<ResolvedPage> {
  try {
    return { status: 200, info: await load() };
  } catch (error) {
    if (error instanceof AppError && error.status === 404) return NOT_FOUND;
    throw error;
  }
}

export async function resolvePage(
  path: string,
  courses: CoursesService,
  careerPaths: CareerPathsService,
): Promise<ResolvedPage> {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  if (isPublicPage(clean)) return { status: 200, info: PUBLIC_PAGES[clean] };
  if (/^\/((dashboard|admin)(\/|$)|discover\/(questions|result)$)/.test(clean))
    return { status: 200 };
  const [, section, slug] = /^\/(courses|paths)\/([a-z0-9-]+)$/.exec(clean) ?? [];
  if (!slug) return NOT_FOUND;
  return unlessMissing(async () => {
    const { title, summary } =
      section === 'courses'
        ? await courses.getPublished(slug, undefined)
        : await careerPaths.get(slug);
    return { title, description: summary };
  });
}

const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** The site removes elements marked data-server-meta on start and manages its own title. */
export function renderMeta({ info }: ResolvedPage, url: string, origin: string): string {
  const meta = (name: string, content: string) =>
    `<meta data-server-meta ${name} content="${escapeHtml(content)}" />`;
  if (!info) {
    return `<title data-server-meta>${SITE_NAME}</title>\n${meta('name="robots"', 'noindex')}`;
  }
  return [
    `<title data-server-meta>${escapeHtml(pageTitle(info.title))}</title>`,
    `<link data-server-meta rel="canonical" href="${escapeHtml(url)}" />`,
    meta('name="description"', info.description),
    meta('property="og:type"', 'website'),
    meta('property="og:site_name"', SITE_NAME),
    meta('property="og:title"', info.title),
    meta('property="og:description"', info.description),
    meta('property="og:url"', url),
    meta('property="og:image"', `${origin}/og.png`),
    meta('name="twitter:card"', 'summary_large_image'),
  ].join('\n    ');
}
