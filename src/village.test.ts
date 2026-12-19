import { describe, expect, test } from 'vitest';
import { data } from './data';
import { onIsland } from './layout';
import { buildings, buildingById, doorPoint } from './village';

test('no two buildings overlap', () => {
  for (const a of buildings) for (const b of buildings) if (a !== b)
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(a.footprint + b.footprint + 0.5);
});

test('every building sits on the island', () => {
  for (const b of buildings) expect(onIsland(b.x, b.z, b.footprint + 1)).toBe(true);
});

test('the Keep sits square in the courtyard', () => {
  expect(buildingById('keep')!.rotation).toBe(0);
});

test('one Project Workshop holds every project, labels from data', () => {
  const n = data.projects.length;
  const shops = buildings.filter((b) => b.kind === 'workshop');
  expect(shops).toHaveLength(1);
  expect(shops[0]).toMatchObject({ id: 'workshop', name: 'Project Workshop', tag: n === 1 ? '1 project' : `${n} projects` });
  expect(buildingById('guild')!.tag).toBe(`${data.experience.length} roles`);
});

test('no project huts are left', () => {
  expect(buildings.some((b) => (b.kind as string) === 'hut')).toBe(false);
  expect(buildings.some((b) => 'projectIndex' in b)).toBe(false);
});

describe('door points', () => {
  test('sit between the building and the plaza', () => {
    for (const b of buildings.filter((x) => x.kind !== 'keep'))
      expect(Math.hypot(...doorPoint(b))).toBeLessThan(Math.hypot(b.x, b.z));
  });
});
