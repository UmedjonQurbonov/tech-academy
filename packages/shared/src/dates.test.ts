import { expect, it } from 'vitest';
import { formatMoment } from './time-zone.ts';

it.each([
  ['en', 'Thursday, January 15, 2026 at 18:00 GMT+5'],
  ['ru', 'четверг, 15 января 2026 г. в 18:00 GMT+5'],
  ['tg', 'панҷшанбе, 15 январи 2026, 18:00 GMT+5'],
] as const)('writes a moment in %s', (language, expected) => {
  expect(formatMoment('2026-01-15T13:00:00Z', 'Asia/Dushanbe', language)).toBe(expected);
});
