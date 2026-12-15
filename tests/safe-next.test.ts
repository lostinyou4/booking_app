import { describe, expect, it } from 'vitest';
import { loginHref, safeNext } from '../lib/safe-next';

describe('safeNext', () => {
  it('keeps paths on this site, with their query', () => {
    expect(safeNext('/reservation?room=pool-villa')).toBe('/reservation?room=pool-villa');
    expect(safeNext('/faq')).toBe('/faq');
  });
  it('falls back for other sites and odd values', () => {
    for (const bad of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      'javascript:alert(1)',
      'mypage',
      '/a\nb',
      '',
      undefined,
      ['/faq'],
      '/' + 'a'.repeat(400),
    ]) {
      expect(safeNext(bad)).toBe('/mypage');
    }
  });
  it('builds a login link that comes back', () => {
    expect(loginHref('/reservation?room=pool-villa')).toBe('/login?next=%2Freservation%3Froom%3Dpool-villa');
  });
});
