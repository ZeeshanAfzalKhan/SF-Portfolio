import { expect, test } from 'vitest';
import { onIsland } from './layout';
import { pathSegments, routeBetween, scatter } from './paths';
import { buildings, buildingById, doorPoint, destinations, PLAZA_HALF_IN, PLAZA_HALF_OUT } from './village';

const cheb = (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z));

test('routes go around the courtyard, never through it', () => {
  const r = routeBetween(buildingById('forge')!, buildingById('post')!);
  expect(r[0]).toEqual(doorPoint(buildingById('forge')!));
  expect(r[r.length - 1]).toEqual(doorPoint(buildingById('post')!));
  for (const [x, z] of r) expect(cheb(x, z)).toBeGreaterThan(PLAZA_HALF_IN);
});

test('one path segment per destination', () => {
  expect(pathSegments()).toHaveLength(destinations.length);
});

test('paths start on the plaza square edge', () => {
  for (const s of pathSegments()) expect(cheb(s.from[0], s.from[1])).toBeCloseTo(PLAZA_HALF_OUT, 1);
});

test('scatter stays on the island and off the plaza', () => {
  for (const [x, z] of scatter(70, 7, 1.1)) {
    expect(onIsland(x, z, 1.5)).toBe(true);
    expect(cheb(x, z)).toBeGreaterThan(PLAZA_HALF_OUT + 0.5);
  }
});

test('scatter avoids buildings and is deterministic', () => {
  const pts = scatter(70, 7, 1.1);
  expect(pts.length).toBeGreaterThan(30);
  expect(pts).toEqual(scatter(70, 7, 1.1));
  for (const [x, z] of pts)
    for (const b of buildings) expect(Math.hypot(x - b.x, z - b.z)).toBeGreaterThan(b.footprint + 1.2);
});
