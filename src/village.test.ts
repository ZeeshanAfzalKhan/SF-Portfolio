import { describe, expect, test } from 'vitest';
import { data } from './data';
import {
  buildings, buildingById, doorPoint, layoutProjects, ISLAND_RADIUS,
} from './village';

test.each([1, 3, 6])('%i project huts never overlap anything', (n) => {
  const fixedBuildings = buildings.filter((b) => b.kind !== 'hut');
  const all = [...fixedBuildings, ...layoutProjects(n).map((p) => ({ ...p, footprint: 1.4 }))];
  for (const a of all) for (const b of all) if (a !== b)
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(a.footprint + b.footprint + 0.5);
  for (const p of layoutProjects(n)) expect(Math.hypot(p.x, p.z) + 1.4).toBeLessThan(ISLAND_RADIUS - 1);
});

test('every building sits inside the island', () => {
  for (const b of buildings) expect(Math.hypot(b.x, b.z) + b.footprint).toBeLessThan(ISLAND_RADIUS - 1);
});

test('one hut per project, labels from data', () => {
  expect(buildings.filter((b) => b.kind === 'hut')).toHaveLength(data.projects.length);
  expect(buildingById('guild')!.tag).toBe(`${data.experience.length} roles`);
});

describe('door points', () => {
  test('sit between the building and the plaza', () => {
    for (const b of buildings.filter((x) => x.kind !== 'keep'))
      expect(Math.hypot(...doorPoint(b))).toBeLessThan(Math.hypot(b.x, b.z));
  });
});
