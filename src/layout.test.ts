import { describe, expect, test } from 'vitest';
import { onLawn, onOpenLawn, PATH_HALF_W } from './layout';
import { pathSegments, scatter } from './paths';
import { ISLAND_RADIUS, PLAZA_INNER, PLAZA_OUTER } from './village';

describe('onOpenLawn', () => {
  test('rejects points on the plaza ring', () => {
    const r = (PLAZA_INNER + PLAZA_OUTER) / 2;
    expect(onOpenLawn(r, 0)).toBe(false);
    expect(onOpenLawn(0, -r)).toBe(false);
  });

  test('rejects points on a path strip, and near one once the margin is added', () => {
    const { from, to } = pathSegments()[0];
    const mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    expect(onOpenLawn(mid[0], mid[1])).toBe(false);
    // 0.8 to the side of the centre line: just off the 0.65 half-width strip.
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const side: [number, number] = [-(to[1] - from[1]) / len, (to[0] - from[0]) / len];
    const near: [number, number] = [mid[0] + side[0] * 0.8, mid[1] + side[1] * 0.8];
    expect(0.8).toBeGreaterThan(PATH_HALF_W);
    expect(onOpenLawn(near[0], near[1])).toBe(true);
    expect(onOpenLawn(near[0], near[1], 0.3)).toBe(false);
  });

  test('rejects points past the coast', () => {
    expect(onLawn(ISLAND_RADIUS * 1.1, 0)).toBe(false);
    expect(onOpenLawn(0, ISLAND_RADIUS * 1.1)).toBe(false);
  });

  test('accepts open lawn', () => {
    for (const [x, z] of scatter(20, 7, 1.1)) expect(onOpenLawn(x, z)).toBe(true);
  });
});
