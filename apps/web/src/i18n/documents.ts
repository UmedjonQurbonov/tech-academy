import type { Language } from '@wta/shared';
import type { Documents } from './en/documents.ts';
import { language } from './index.ts';

const all: Record<Language, () => Promise<{ documents: Documents }>> = {
  en: () => import('./en/documents.ts'),
  ru: () => import('./ru/documents.ts'),
  tg: () => import('./tg/documents.ts'),
};

/** The longest texts of the site. They load together with the first page that shows one. */
export const { documents } = await all[language]();
