import dayjs from 'dayjs';
import { afterEach, describe, expect, it } from 'vitest';

import { formatTripTime, parseTripTime } from './tripTime';

const originalTZ = process.env.TZ;

describe('formatTripTime', () => {
  afterEach(() => {
    process.env.TZ = originalTZ;
  });

  it('formats the picked wall-clock time without timezone conversion', () => {
    process.env.TZ = 'Asia/Singapore';
    expect(formatTripTime(dayjs('2026-12-18T10:00:00'))).toBe('10:00 am');
    expect(formatTripTime(dayjs('2026-12-18T14:30:00'))).toBe('02:30 pm');
  });

  it('returns undefined when there is no time', () => {
    expect(formatTripTime(undefined)).toBeUndefined();
    expect(formatTripTime(null)).toBeUndefined();
  });
});

describe('parseTripTime', () => {
  it('parses a stored time onto today', () => {
    const parsed = parseTripTime('02:00 pm');
    expect(parsed?.format('HH:mm')).toBe('14:00');
    expect(parsed?.format('YYYY-MM-DD')).toBe(dayjs().format('YYYY-MM-DD'));
  });

  it('round-trips with formatTripTime', () => {
    expect(formatTripTime(parseTripTime('10:00 am'))).toBe('10:00 am');
    expect(formatTripTime(parseTripTime('11:45 pm'))).toBe('11:45 pm');
  });

  it('returns undefined for missing or invalid times', () => {
    expect(parseTripTime(undefined)).toBeUndefined();
    expect(parseTripTime('')).toBeUndefined();
    expect(parseTripTime('not a time')).toBeUndefined();
  });
});
