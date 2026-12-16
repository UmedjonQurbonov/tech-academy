import type { Reading } from '@wta/shared';
import { text } from '../../i18n/index.ts';

/** How far a reader is, in words. */
export function describeReading({ chapter, finishedAt }: Reading, chapters: number): string {
  const t = text.books.book;
  if (finishedAt) return t.finished;
  return chapter === 0 ? t.justStarted : `${t.chapter} ${chapter} / ${chapters}`;
}
