import { z } from 'zod';

/** Languages of the site and of the emails, as ISO 639-1 codes. */
export const LANGUAGES = ['en', 'ru', 'tg'] as const;
export type Language = (typeof LANGUAGES)[number];

export const languageSchema = z.object({ language: z.enum(LANGUAGES) });
export type LanguageInput = z.infer<typeof languageSchema>;
