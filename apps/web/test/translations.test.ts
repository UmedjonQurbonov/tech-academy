import { PUBLIC_PAGES } from '@wta/shared';
import { describe, expect, it } from 'vitest';
import { careerPaths } from '../../api/prisma/seed/career-paths.ts';
import { traitTitle } from '../../api/src/modules/assessment/first-version.ts';
import { pathProfiles, scaleTexts } from '../../api/src/modules/assessment/profiles.ts';
import { questions } from '../../api/src/modules/assessment/questionnaire.ts';
import { content as ru } from '../src/shared/i18n/ru/content.ts';
import { content as tg } from '../src/shared/i18n/tg/content.ts';

// The dictionaries are typed, so a missing text does not compile. These texts reach the site in
// English and are looked up, so a missing one would silently stay in English.

const sources = import.meta.glob<string>(
  [
    '../../../packages/shared/src/*.ts',
    '../../api/src/**/*.ts',
    '!**/*.test.ts',
    '!**/generated/**',
    '!**/mails/**',
    '!**/config/**',
    '!**/mentor.prompt.ts',
    '!**/assessment/questionnaire.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** Every sentence in the code that could be sent to the site, with "#" for what varies. */
const messages = Object.values(sources).flatMap((source) =>
  [...source.matchAll(/'((?:[^'\\\n]|\\.)+)'|`([^`\n]+)`/g)]
    .map((match) => match[1] ?? match[2] ?? '')
    .filter((sentence) => /^[A-Z].* .*([.?!]|https:\/\/)$/.test(sentence)),
);

describe.each([
  ['Russian', ru],
  ['Tajik', tg],
])('%s', (_, content) => {
  it.each<[string, string[]]>([
    ['page titles', Object.values(PUBLIC_PAGES).flatMap((page) => Object.values(page))],
    [
      'career paths',
      careerPaths.flatMap(({ title, summary, description, tasks, skills, steps }) => [
        title,
        summary,
        description,
        ...tasks,
        ...skills,
        ...steps,
      ]),
    ],
    ['questions', questions.flatMap(({ text, options }) => [text, ...options.map((o) => o.text)])],
    ['scales', Object.values(scaleTexts).flatMap((scale) => Object.values(scale))],
    ['reasons', pathProfiles.flatMap(({ scales }) => scales.map(({ why }) => why))],
    [
      'scales of the first assessment',
      ['logic', 'analysis', 'detail', 'communication', 'organisation'].map(traitTitle),
    ],
  ])('has all %s', (_, texts) => {
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.filter((text) => !content[text])).toEqual([]);
  });

  it('has the messages that students can meet', async () => {
    const missing = messages
      .map((message) => message.replace(/\$\{[^}]+\}|\d[\d,]*/g, '#'))
      .filter((message) => !content[message] && !/^\S+ not found\.$/.test(message));
    // What is left is for staff, whose pages are in English. If a new message lands in this file,
    // translate it, or accept it with `vitest -u` if only staff can meet it.
    const list = [...new Set(missing)].sort().join('\n');
    await expect(`${list}\n`).toMatchFileSnapshot('./messages-for-staff.txt');
  });

  it('keeps every number', () => {
    const numbers = (text: string) => text.split('#').length;
    const lost = Object.entries(content).filter(([from, to]) => numbers(from) !== numbers(to));
    expect(lost).toEqual([]);
  });
});

it('translates the same texts into both languages', () => {
  expect(Object.keys(tg).sort()).toEqual(Object.keys(ru).sort());
});
