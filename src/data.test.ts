import { describe, expect, test } from 'vitest';
import { data, firstName, formatMonth, formatRange, initials, shortProjectName } from './data';

describe('data helpers', () => {
  test('formatMonth', () => {
    expect(formatMonth('2026-07')).toBe('Jul 2026');
    expect(formatMonth('')).toBe('Present');
    expect(formatMonth(undefined)).toBe('Present');
  });
  test('formatRange', () => {
    expect(formatRange('2026-01', '2026-06')).toBe('Jan 2026 – Jun 2026');
    expect(formatRange(undefined, '2021-04')).toBe('Apr 2021');
  });
  test('shortProjectName', () => {
    expect(shortProjectName('Memoir – A Daily Journal')).toBe('Memoir');
    expect(shortProjectName('Portfolio with Dashboard')).toBe('Portfolio with Dashboard');
    expect(shortProjectName('Memoir: A Daily Journal')).toBe('Memoir');
    expect(shortProjectName('Uber Clone: Ride Hailing App')).toBe('Uber Clone');
  });
  test('identity comes from the JSON', () => {
    expect(initials).toBe('ZK');
    expect(firstName).toBe('Zeeshan');
    expect(data.projects.length).toBeGreaterThan(0);
  });
});
