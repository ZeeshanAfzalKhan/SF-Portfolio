import { describe, expect, test } from 'vitest';
import { buildingById } from './village';
import { HOME_DIR, clampTarget, dot, focusPose, framingDistance, hiddenBehindKeep, isClick, rightOf, screenUpOf, sub } from './camera';

describe('camera math', () => {
  test('isClick', () => {
    expect(isClick(0)).toBe(true);
    expect(isClick(6)).toBe(true);
    expect(isClick(7)).toBe(false);
  });
  test('portrait frames wider than landscape', () => {
    expect(framingDistance(16 / 9)).toBeCloseTo(40, 0);
    expect(framingDistance(390 / 844)).toBeGreaterThan(framingDistance(16 / 9));
    expect(framingDistance(0.2)).toBeLessThanOrEqual(60);
  });
  test('desktop focus shifts target to camera-right, mobile shifts it down', () => {
    const b = buildingById('forge')!;
    const desk = focusPose(b, HOME_DIR, 35, { w: 1440, h: 900 });
    const mob = focusPose(b, HOME_DIR, 35, { w: 390, h: 844 });
    expect(dot(sub(desk.target, [b.x, 0, b.z]), rightOf(HOME_DIR))).toBeGreaterThan(0);
    expect(dot(sub(mob.target, [b.x, 0, b.z]), screenUpOf(HOME_DIR))).toBeLessThan(0);
  });
  test('clampTarget keeps the view over the island', () => {
    expect(Math.hypot(...(clampTarget([30, 0, 0]).filter((_, i) => i !== 1) as [number, number]))).toBeCloseTo(16);
  });
});

describe('hidden behind the Keep from the home view', () => {
  const keep = buildingById('keep')!;
  // Same convention as village.ts: x = r·sin(a), z = r·cos(a).
  const at = (r: number, deg: number, footprint: number) => ({
    ...buildingById('monument')!,
    x: r * Math.sin((deg * Math.PI) / 180),
    z: r * Math.cos((deg * Math.PI) / 180),
    footprint,
  });
  test('a spot straight behind the Keep is hidden, one in front or off to the side is not', () => {
    expect(hiddenBehindKeep(at(9.5, 245, 1.6), keep, HOME_DIR)).toBe(true);
    expect(hiddenBehindKeep(at(9.5, 225, 1.6), keep, HOME_DIR)).toBe(true);
    expect(hiddenBehindKeep(at(9.5, 45, 1.6), keep, HOME_DIR)).toBe(false);
    expect(hiddenBehindKeep(at(9.5, 135, 1.6), keep, HOME_DIR)).toBe(false);
    // Behind the Keep but well off to the side of the camera's line: still in view.
    expect(hiddenBehindKeep(at(9.5, 285, 1.6), keep, HOME_DIR)).toBe(false);
  });
  test('the Trophy Monument is in view', () => {
    expect(hiddenBehindKeep(buildingById('monument')!, keep, HOME_DIR)).toBe(false);
  });
});
