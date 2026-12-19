import { describe, expect, test } from 'vitest';
import { DROP_TIME, buildingPose, dropPose, easeOutBack, easeOutBounce, introDelay, landedCount, squash } from './anim';

test('dropPose', () => {
  expect(dropPose(-0.1)).toMatchObject({ scale: 0, landed: false });
  expect(dropPose(0).y).toBeCloseTo(12);
  expect(dropPose(0.7)).toMatchObject({ y: 0, scale: 1, landed: true });
});
test('squash settles', () => {
  expect(squash(0.1).sy).toBeLessThan(1);
  expect(squash(0.6)).toEqual({ sx: 1, sy: 1 });
});
test('easings hit the endpoints', () => {
  for (const f of [easeOutBounce, easeOutBack]) { expect(f(0)).toBeCloseTo(0); expect(f(1)).toBeCloseTo(1); }
});

describe('intro timing', () => {
  test('buildings start 0.3 s after the start, 0.12 s apart', () => {
    expect(introDelay(0)).toBeCloseTo(0.3);
    expect(introDelay(5)).toBeCloseTo(0.9);
  });

  test('buildingPose drops each building after its own delay', () => {
    expect(buildingPose(0.2, 0, false)).toMatchObject({ scale: 0, landed: false });
    expect(buildingPose(0.3, 0, false).y).toBeCloseTo(12);
    expect(buildingPose(0.3 + DROP_TIME, 0, false)).toMatchObject({ y: 0, scale: 1, landed: true });
    expect(buildingPose(0.3 + DROP_TIME, 1, false).landed).toBe(false);
  });

  test('with reduced motion every building stands at once, with no drop', () => {
    expect(buildingPose(0, 14, true)).toEqual({ y: 0, scale: 1, landed: true });
    expect(landedCount(0, 15, true)).toBe(15);
  });

  test('landedCount counts the buildings down so far, in order', () => {
    expect(landedCount(0, 15, false)).toBe(0);
    expect(landedCount(0.3 + DROP_TIME, 15, false)).toBe(1);
    expect(landedCount(0.3 + 0.12 * 2 + DROP_TIME + 0.01, 15, false)).toBe(3);
    expect(landedCount(100, 15, false)).toBe(15);
  });

  test('a landing squash is smaller than a click squash', () => {
    expect(squash(0.05, 0.5).sy).toBeGreaterThan(squash(0.05).sy);
    expect(squash(0.05, 0.5).sy).toBeLessThan(1);
  });
});
