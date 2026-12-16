import type { PageInfo, PublicPagePath } from '@wta/shared';
import { PUBLIC_PAGES } from '@wta/shared';
import { translate } from './translate.ts';

/** Title and description of a fixed public page in the language of the site. */
export function publicPage(path: PublicPagePath): PageInfo {
  const { title, description } = PUBLIC_PAGES[path];
  return { title: translate(title), description: translate(description) };
}
