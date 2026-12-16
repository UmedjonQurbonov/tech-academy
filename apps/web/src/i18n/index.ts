import type { Language } from '@wta/shared';
import { LANGUAGES } from '@wta/shared';
import { common as englishCommon } from './en/common.ts';
import type { Dictionary } from './en/index.ts';

const STORAGE_KEY = 'language';

const known = (tag: string | null): Language | undefined =>
  LANGUAGES.find((item) => item === tag?.slice(0, 2));

/** What the visitor chose here before, or else the first language of the browser that we have. */
function findLanguage(): Language {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Some browsers forbid storage. The choice then lasts until the next page load.
  }
  return known(stored) ?? navigator.languages.map(known).find(Boolean) ?? 'en';
}

const dictionaries: Record<Language, () => Promise<{ dictionary: Dictionary }>> = {
  en: () => import('./en/index.ts'),
  ru: () => import('./ru/index.ts'),
  tg: () => import('./tg/index.ts'),
};
const contents: Record<Language, () => Promise<{ content: Record<string, string> }>> = {
  en: () => Promise.resolve({ content: {} }),
  ru: () => import('./ru/content.ts'),
  tg: () => import('./tg/content.ts'),
};

export const language = findLanguage();
document.documentElement.lang = language;

const [{ dictionary }, { content }] = await Promise.all([
  dictionaries[language](),
  contents[language](),
]);

/** The texts of the site in the chosen language, which stays the same until the page reloads. */
export const text = dictionary;

/** Pages for staff are in English only (docs/roadmap.md). */
export const inEnglish = () => language === 'en' || /^\/admin(\/|$)/.test(window.location.pathname);

/** For components that also stand on staff pages. */
export const commonText = () => (inEnglish() ? englishCommon : text.common);

const NUMBER = /\d[\d,]*/g;

/**
 * Translates a text that reaches the site in English: messages of the API and of the validation
 * rules it shares with the site, and what the academy wrote about careers and in the assessment.
 * Numbers may differ: "Use at most 1,000 characters." is listed as "Use at most # characters."
 * A text that is not listed, for example because it was edited, stays in English.
 */
export function translate(english: string): string {
  if (inEnglish()) return english;
  const exact = content[english];
  if (exact !== undefined) return exact;
  // "Course not found.", "Event not found." and so on.
  if (english.endsWith(' not found.')) return content['Not found.'] ?? english;
  const numbers = english.match(NUMBER) ?? [];
  const pattern = content[english.replace(NUMBER, '#')];
  if (pattern === undefined) return english;
  return pattern.replaceAll('#', () =>
    new Intl.NumberFormat('ru').format(Number((numbers.shift() ?? '').replaceAll(',', ''))),
  );
}

/** Starts the site again in another language. A form with unsaved changes asks first. */
export function changeLanguage(next: Language) {
  localStorage.setItem(STORAGE_KEY, next);
  window.location.reload();
}
