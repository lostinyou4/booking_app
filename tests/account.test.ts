import { describe, expect, it } from 'vitest';
import { maskEmail, phoneDigits, samePerson } from '../lib/account';

describe('maskEmail', () => {
  it('keeps the start and the domain', () => {
    expect(maskEmail('things8134@naver.com')).toBe('th******@naver.com');
    expect(maskEmail('a-very-long-name-here@naver.com')).toBe('a-******@naver.com');
    expect(maskEmail('kim@example.com')).toBe('k***@example.com');
    expect(maskEmail('a@b.kr')).toBe('a***@b.kr');
  });
});

describe('samePerson', () => {
  const user = { name: '김숲', phone: '010-1234-5678' };
  it('ignores dashes and spaces around the name', () => {
    expect(samePerson(user, ' 김숲 ', '01012345678')).toBe(true);
    expect(phoneDigits('010-1234-5678')).toBe('01012345678');
  });
  it('needs both to match, and a phone on the account', () => {
    expect(samePerson(user, '김숲', '01012345679')).toBe(false);
    expect(samePerson(user, '이숲', '01012345678')).toBe(false);
    expect(samePerson({ name: '김숲', phone: null }, '김숲', '01012345678')).toBe(false);
  });
});
