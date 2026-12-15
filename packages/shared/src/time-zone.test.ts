import { describe, expect, it } from 'vitest';
import { fromWallTime, isTimeZone, toWallTime } from './index.ts';

describe('wall times', () => {
  it.each([
    ['2026-01-15T18:00', 'Asia/Dushanbe', '2026-01-15T13:00:00.000Z'],
    ['2026-01-15T18:00', 'Europe/Berlin', '2026-01-15T17:00:00.000Z'],
    ['2026-07-15T18:00', 'Europe/Berlin', '2026-07-15T16:00:00.000Z'],
    ['2026-07-15T00:30', 'America/New_York', '2026-07-15T04:30:00.000Z'],
    ['2026-01-15T18:00', 'Asia/Kolkata', '2026-01-15T12:30:00.000Z'],
    ['2026-01-15T18:00', 'UTC', '2026-01-15T18:00:00.000Z'],
    // The nights when Berlin changes its clocks.
    ['2026-03-29T01:59', 'Europe/Berlin', '2026-03-29T00:59:00.000Z'],
    ['2026-03-29T03:00', 'Europe/Berlin', '2026-03-29T01:00:00.000Z'],
    ['2026-10-25T02:30', 'Europe/Berlin', '2026-10-25T00:30:00.000Z'],
    ['2026-10-25T03:30', 'Europe/Berlin', '2026-10-25T02:30:00.000Z'],
  ])('%s in %s is %s', (wall, zone, iso) => {
    expect(fromWallTime(wall, zone)?.toISOString()).toBe(iso);
    expect(toWallTime(iso, zone)).toBe(wall);
  });

  it('refuses times that do not exist', () => {
    expect(fromWallTime('2026-03-29T02:30', 'Europe/Berlin')).toBeUndefined();
    expect(fromWallTime('', 'UTC')).toBeUndefined();
    expect(fromWallTime('tomorrow', 'UTC')).toBeUndefined();
  });

  it('recognises time zones', () => {
    expect(isTimeZone('Asia/Dushanbe')).toBe(true);
    expect(isTimeZone('Mars/Olympus')).toBe(false);
  });
});
