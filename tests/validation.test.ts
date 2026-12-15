import { describe, expect, it } from 'vitest';
import {
  bookingSchema,
  bookingUpdateSchema,
  findIdSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from '../lib/validation';

describe('signupSchema', () => {
  const ok = { email: '  Kim@Example.COM ', name: ' 김숲 ', phone: '010-1234-5678', password: 'long-enough' };
  it('trims and lowercases', () => {
    expect(signupSchema.parse(ok)).toMatchObject({ email: 'kim@example.com', name: '김숲' });
  });
  it('needs a phone number, which account recovery uses', () => {
    const { phone, ...noPhone } = ok;
    expect(phone).toBeTruthy();
    expect(signupSchema.safeParse(noPhone).error?.issues[0].message).toBe('연락처를 입력해 주세요.');
    expect(signupSchema.safeParse({ ...ok, phone: '' }).success).toBe(false);
  });
  it('accepts Korean phone numbers with or without dashes', () => {
    expect(signupSchema.parse({ ...ok, phone: '010-1234-5678' }).phone).toBe('010-1234-5678');
    expect(signupSchema.parse({ ...ok, phone: '0331234567' }).phone).toBe('0331234567');
    expect(signupSchema.safeParse({ ...ok, phone: '12345' }).success).toBe(false);
  });
  it('refuses short passwords and passwords bcrypt would cut', () => {
    expect(signupSchema.safeParse({ ...ok, password: 'short' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...ok, password: '가'.repeat(25) }).success).toBe(false); // 75 bytes
  });
});

it('loginSchema refuses a missing email with a Korean message', () => {
  const r = loginSchema.safeParse({ password: 'x' });
  expect(r.success).toBe(false);
  expect(r.error?.issues[0].message).toMatch('이메일');
});

describe('bookingSchema', () => {
  it('reads the guest count from a string', () => {
    expect(
      bookingSchema.parse({ room: 'pool-villa', checkIn: '2026-12-20', checkOut: '2026-12-22', guests: '5' })
        .guests,
    ).toBe(5);
  });
  it('refuses fractional or missing guests', () => {
    const base = { room: 'pool-villa', checkIn: '2026-12-20', checkOut: '2026-12-22' };
    expect(bookingSchema.safeParse({ ...base, guests: 2.5 }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...base, guests: 0 }).success).toBe(false);
  });
});

it('bookingUpdateSchema only allows confirm and cancel', () => {
  expect(bookingUpdateSchema.safeParse({ status: 'PENDING' }).success).toBe(false);
  expect(bookingUpdateSchema.parse({ status: 'CANCELLED' }).status).toBe('CANCELLED');
});

describe('account recovery', () => {
  it('finds an ID by name and phone', () => {
    expect(findIdSchema.parse({ name: ' 김숲 ', phone: '01012345678' })).toEqual({
      name: '김숲',
      phone: '01012345678',
    });
    expect(findIdSchema.safeParse({ name: '김숲' }).success).toBe(false);
  });
  it('checks first without a password, and refuses a short new one', () => {
    const who = { email: 'kim@example.com', name: '김숲', phone: '010-1234-5678' };
    expect(resetPasswordSchema.parse(who).password).toBeUndefined();
    expect(resetPasswordSchema.parse({ ...who, password: 'new-password' }).password).toBe('new-password');
    expect(resetPasswordSchema.safeParse({ ...who, password: 'short' }).success).toBe(false);
  });
});
