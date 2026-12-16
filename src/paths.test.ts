import { expect, test } from 'vitest';
import { pathSegments, routeBetween, scatter } from './paths';
import { buildings, buildingById, doorPoint, destinations, ISLAND_RADIUS, PLAZA_INNER, PLAZA_OUTER } from './village';

test('route walks around the Keep, never through it', () => {
  const r = routeBetween(buildingById('forge')!, buildingById('post')!);
  expect(r[0]).toEqual(doorPoint(buildingById('forge')!));
  expect(r[r.length - 1]).toEqual(doorPoint(buildingById('post')!));
  for (const [x, z] of r) expect(Math.hypot(x, z)).toBeGreaterThan(PLAZA_INNER);
});

test('one path segment per destination, starting at the plaza edge', () => {
  const segs = pathSegments();
  expect(segs).toHaveLength(destinations.length);
  for (const s of segs) expect(Math.hypot(...s.from)).toBeCloseTo(PLAZA_OUTER);
});

test('scatter avoids buildings, paths, plaza and the coast, and is deterministic', () => {
  const pts = scatter(70, 7, 1.1);
  expect(pts.length).toBeGreaterThan(30);
  expect(pts).toEqual(scatter(70, 7, 1.1));
  for (const [x, z] of pts) {
    const r = Math.hypot(x, z);
    expect(r).toBeGreaterThan(PLAZA_OUTER + 0.5);
    expect(r).toBeLessThan(ISLAND_RADIUS - 1.5);
    for (const b of buildings) expect(Math.hypot(x - b.x, z - b.z)).toBeGreaterThan(b.footprint + 1.2);
  }
});
