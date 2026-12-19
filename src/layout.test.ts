import { describe, expect, test } from 'vitest';
import { islandOutline, onIsland, onOpenLawn, PATH_HALF_W, WINDMILL } from './layout';
import { pathSegments, scatter } from './paths';
import { ISLAND_HALF, PLAZA_HALF_IN, PLAZA_HALF_OUT } from './village';

test('square island with rounded corners', () => {
  expect(onIsland(15, 0)).toBe(true);
  expect(onIsland(0, -15)).toBe(true);
  expect(onIsland(18, 0)).toBe(false);
  expect(onIsland(16.5, 16.5)).toBe(false);          // the corner is rounded off
  for (const [x, z] of islandOutline(0, 256)) expect(Math.max(Math.abs(x), Math.abs(z))).toBeLessThanOrEqual(ISLAND_HALF + 0.4);
});

test('the windmill stands on the island', () => {
  // Its stone base is 1.35 across the middle.
  expect(onIsland(WINDMILL[0], WINDMILL[1], 1.35 + 0.3)).toBe(true);
});

describe('onOpenLawn', () => {
  test('rejects points on the plaza ring', () => {
    const r = (PLAZA_HALF_IN + PLAZA_HALF_OUT) / 2;
    expect(onOpenLawn(r, 0)).toBe(false);
    expect(onOpenLawn(0, -r)).toBe(false);
    expect(onOpenLawn(r, r)).toBe(false);              // the courtyard's corner
  });

  test('rejects points on a walking lane (invisible), and near one once the margin is added', () => {
    const { from, to } = pathSegments()[0];
    const mid: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    expect(onOpenLawn(mid[0], mid[1])).toBe(false);
    // 0.8 to the side of the centre line: just off the 0.65 half-width lane.
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const side: [number, number] = [-(to[1] - from[1]) / len, (to[0] - from[0]) / len];
    const near: [number, number] = [mid[0] + side[0] * 0.8, mid[1] + side[1] * 0.8];
    expect(0.8).toBeGreaterThan(PATH_HALF_W);
    expect(onOpenLawn(near[0], near[1])).toBe(true);
    expect(onOpenLawn(near[0], near[1], 0.3)).toBe(false);
  });

  test('rejects points past the coast', () => {
    expect(onIsland(ISLAND_HALF * 1.1, 0)).toBe(false);
    expect(onOpenLawn(0, ISLAND_HALF * 1.1)).toBe(false);
  });

  test('accepts open lawn', () => {
    for (const [x, z] of scatter(20, 7, 1.1)) expect(onOpenLawn(x, z)).toBe(true);
  });
});
