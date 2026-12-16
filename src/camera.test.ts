import { describe, expect, test } from 'vitest';
import { buildingById } from './village';
import { HOME_DIR, clampTarget, dot, focusPose, framingDistance, isClick, rightOf, screenUpOf, sub } from './camera';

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
