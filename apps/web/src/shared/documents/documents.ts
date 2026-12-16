import type { Language } from '@wta/shared';
import { language } from '@/shared/i18n';
import type { Documents } from './en.ts';

const all: Record<Language, () => Promise<{ documents: Documents }>> = {
  en: () => import('./en.ts'),
  ru: () => import('./ru.ts'),
  tg: () => import('./tg.ts'),
};

/** The longest texts of the site. They load together with the first page that shows one. */
export const { documents } = await all[language]();
