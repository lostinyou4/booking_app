import { describe, expect, it } from 'vitest';
import {
  EXTRA_GUEST_FEE,
  MAX_NIGHTS,
  addDays,
  formatDay,
  guestCanCancel,
  nightsBetween,
  parseDay,
  quote,
  readChoice,
  stayProblem,
  todayInKorea,
} from '../lib/stay';

describe('parseDay', () => {
  it('reads a calendar day as UTC midnight', () => {
    expect(parseDay('2026-12-24')?.toISOString()).toBe('2026-12-24T00:00:00.000Z');
  });
  it('refuses days that do not exist and other shapes', () => {
    for (const bad of ['2026-02-30', '2026-13-01', '2026-1-5', '20261224', '', '2026-12-24T00:00:00Z']) {
      expect(parseDay(bad)).toBeNull();
    }
  });
});

describe('todayInKorea', () => {
  it('is already the next day in Korea at 15:00 UTC', () => {
    expect(todayInKorea(new Date('2026-12-14T15:00:00Z'))).toBe('2026-12-15');
    expect(todayInKorea(new Date('2026-12-14T14:59:59Z'))).toBe('2026-12-14');
  });
});

describe('nightsBetween', () => {
  it('counts nights across a month and a year end', () => {
    expect(nightsBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(nightsBetween('2028-02-28', '2028-03-01')).toBe(2); // leap year
  });
});

describe('stayProblem', () => {
  const today = '2026-12-15';
  it('accepts a stay starting today', () => {
    expect(stayProblem('2026-12-15', '2026-12-16', today)).toBeNull();
  });
  it('refuses past check-in, zero nights, too many nights, too far ahead', () => {
    expect(stayProblem('2026-12-14', '2026-12-16', today)).toMatch('지난 날짜');
    expect(stayProblem('2026-12-20', '2026-12-20', today)).toMatch('다음 날');
    expect(stayProblem('2026-12-21', '2026-12-20', today)).toMatch('다음 날');
    expect(stayProblem('2026-12-20', addDays('2026-12-20', MAX_NIGHTS), today)).toBeNull();
    expect(stayProblem('2026-12-20', addDays('2026-12-20', MAX_NIGHTS + 1), today)).toMatch(
      `${MAX_NIGHTS}박`,
    );
    expect(stayProblem(addDays(today, 366), addDays(today, 367), today)).toMatch('365일');
    expect(stayProblem('2026-02-30', '2026-03-02', today)).toMatch('날짜');
  });
});

describe('quote', () => {
  const room = { price: 320_000, baseGuests: 2 };
  it('charges only the room up to the base guests', () => {
    expect(quote(room, 2, 3)).toMatchObject({ extraGuests: 0, extraTotal: 0, total: 960_000 });
    expect(quote(room, 1, 1).total).toBe(320_000);
  });
  it('adds the extra-guest fee per guest per night', () => {
    expect(quote(room, 3, 2)).toMatchObject({
      extraGuests: 1,
      roomTotal: 640_000,
      extraTotal: EXTRA_GUEST_FEE * 2,
      total: 640_000 + EXTRA_GUEST_FEE * 2,
    });
  });
});

describe('guestCanCancel', () => {
  it('allows cancelling until the day before check-in', () => {
    expect(guestCanCancel(parseDay('2026-12-16')!, '2026-12-15')).toBe(true);
    expect(guestCanCancel(parseDay('2026-12-15')!, '2026-12-15')).toBe(false);
  });
});

it('formats a stay day without the time zone moving it', () => {
  expect(formatDay(parseDay('2026-01-05')!)).toBe('2026. 01. 05.');
});

describe('readChoice', () => {
  const today = '2026-12-15';
  it('keeps bookable dates and a guest count the room holds', () => {
    expect(readChoice({ checkIn: '2026-12-24', checkOut: '2026-12-26', guests: '3' }, 4, today)).toEqual({
      checkIn: '2026-12-24',
      checkOut: '2026-12-26',
      guests: 3,
    });
  });
  it('drops past dates, reversed dates and guest counts the room cannot hold', () => {
    expect(readChoice({ checkIn: '2026-12-01', checkOut: '2026-12-03', guests: '5' }, 4, today)).toEqual({});
    expect(readChoice({ checkIn: '2026-12-26', checkOut: '2026-12-24', guests: '2.5' }, 4, today)).toEqual(
      {},
    );
    expect(readChoice({ checkIn: '2026-12-24', guests: '0' }, 4, today)).toEqual({});
  });
  it('reads the first value when a key is repeated', () => {
    expect(readChoice({ guests: ['2', '9'] }, 4, today)).toEqual({ guests: 2 });
  });
});
