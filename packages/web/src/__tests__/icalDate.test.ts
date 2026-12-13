import { afterEach, describe, expect, it, vi } from 'vitest';
import { toICalUtc } from '../icalDate';

describe('toICalUtc', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ['Europe/Zurich', '2026-12-20T10:00', '20261220T090000Z'],
    ['Europe/Zurich', '2026-07-20T10:00', '20260720T080000Z'],
    ['America/New_York', '2026-12-20T22:30:15', '20261221T033015Z'],
  ])('converts %s local time %s to UTC', (timeZone, local, expected) => {
    vi.stubEnv('TZ', timeZone);
    expect(toICalUtc(local)).toBe(expected);
  });
});
