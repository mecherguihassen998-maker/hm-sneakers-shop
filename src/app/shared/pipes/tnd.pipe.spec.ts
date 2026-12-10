import { describe, expect, it } from 'vitest';
import { formaterTnd } from './tnd.pipe';

describe('pipe tnd', () => {
  it('formate les millimes avec trois décimales et une virgule', () => {
    expect(formaterTnd(24_500)).toBe('24,500\u00a0DT');
    expect(formaterTnd(7_000)).toBe('7,000\u00a0DT');
  });

  it('sépare les milliers', () => {
    expect(formaterTnd(1_289_000)).toBe('1\u202f289,000\u00a0DT');
  });
});
