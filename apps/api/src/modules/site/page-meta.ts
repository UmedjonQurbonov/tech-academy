import type { PageInfo } from '@wta/shared';
import { pageTitle, PUBLIC_PAGES, SITE_NAME } from '@wta/shared';
import { AppError } from '../../lib/errors.ts';
import type { BooksService } from '../books/books.service.ts';
import type { CareerPathsService } from '../career-paths/career-paths.service.ts';
import type { CoursesService } from '../courses/courses.service.ts';
import type { EventsService } from '../events/events.service.ts';
import type { JobsService } from '../jobs/jobs.service.ts';

export interface PageSources {
  courses: CoursesService;
  careerPaths: CareerPathsService;
  events: EventsService;
  jobs: JobsService;
  books: BooksService;
}

export interface ResolvedPage {
  status: 200 | 404;
  /** Absent for pages that search engines should not index. */
  info?: PageInfo;
}

interface PageContent {
  title: string;
  summary: string;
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

export async function resolvePage(path: string, sources: PageSources): Promise<ResolvedPage> {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  if (isPublicPage(clean)) return { status: 200, info: PUBLIC_PAGES[clean] };
  if (
    /^\/((dashboard|admin)(\/|$)|mentor\/[0-9a-f-]+$|community\/(new|posts|members)(\/|$)|discover\/(questions|result|example)$)/.test(
      clean,
    )
  )
    return { status: 200 };
  const { courses, careerPaths, events, jobs, books } = sources;
  const sections = new Map<string | undefined, (slug: string) => Promise<PageContent>>([
    ['courses', (slug) => courses.getPublished(slug, undefined)],
    ['paths', (slug) => careerPaths.get(slug)],
    ['events', (slug) => events.getPublic(slug, undefined)],
    ['reading-room', (slug) => books.getPublished(slug, undefined)],
    ['career-center/jobs', (slug) => jobs.getPublic(slug, undefined)],
  ]);
  const [, section, slug] = /^\/(.+)\/([a-z0-9-]+)$/.exec(clean) ?? [];
  const load = sections.get(section);
  if (!load || !slug) return NOT_FOUND;
  return unlessMissing(async () => {
    const { title, summary } = await load(slug);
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
