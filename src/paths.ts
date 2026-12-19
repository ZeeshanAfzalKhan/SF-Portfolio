import { rng } from './rng';
import { onIsland, squareEdgeDistance, type Pt } from './layout';
import {
  buildings, destinations, doorPoint, ISLAND_HALF, PLAZA_HALF_OUT, PLAZA_WALK_HALF,
  type BuildingDef,
} from './village';

// layout.ts reads pathSegments() lazily, so the two modules may import each other:
// nothing here calls into layout.ts at the top level.

/** Path strips from the plaza's outer edge out to each building's door. */
export function pathSegments(): Array<{ from: Pt; to: Pt }> {
  return destinations.map((b) => {
    const to = doorPoint(b);
    const len = Math.hypot(to[0], to[1]) || 1;
    const [dx, dz] = [to[0] / len, to[1] / len];
    const d = squareEdgeDistance(dx, dz, PLAZA_HALF_OUT);
    return { from: [dx * d, dz * d] as Pt, to };
  });
}

/** Corner radius of the square ring villagers walk round the courtyard. */
const WALK_CORNER_R = 1;
const WALK_STEP = (3 * Math.PI) / 180;

const angleOf = (x: number, z: number) => Math.atan2(x, z);
const onWalk = (a: number): Pt => {
  const [dx, dz] = [Math.sin(a), Math.cos(a)];
  const d = squareEdgeDistance(dx, dz, PLAZA_WALK_HALF, WALK_CORNER_R);
  return [dx * d, dz * d];
};

/** Door A, onto the courtyard walk, round the shorter way (corners rounded, clear of the Keep), off to door B. */
export function routeBetween(a: BuildingDef, b: BuildingDef): Pt[] {
  const da = doorPoint(a);
  const db = doorPoint(b);
  const a0 = angleOf(...da);
  const a1 = angleOf(...db);
  let delta = a1 - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  const steps = Math.max(1, Math.ceil(Math.abs(delta) / WALK_STEP));
  const route: Pt[] = [da];
  for (let i = 0; i <= steps; i++) route.push(onWalk(a0 + (delta * i) / steps));
  route.push(db);
  return route;
}

/** Distance from point p to segment s (clamped to its ends). */
export function distToSegment(p: Pt, s: { from: Pt; to: Pt }) {
  const [dx, dz] = [s.to[0] - s.from[0], s.to[1] - s.from[1]];
  const l2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - s.from[0]) * dx + (p[1] - s.from[1]) * dz) / l2));
  return Math.hypot(p[0] - (s.from[0] + t * dx), p[1] - (s.from[1] + t * dz));
}

/** Seeded spots for trees, rocks and flowers, kept off buildings, paths, plaza and coast. */
export function scatter(count: number, seed: number, minGap: number): Pt[] {
  const rand = rng(seed);
  const segs = pathSegments();
  const pts: Pt[] = [];
  for (let tries = 0; pts.length < count && tries < 2000; tries++) {
    const p: Pt = [(rand() * 2 - 1) * ISLAND_HALF, (rand() * 2 - 1) * ISLAND_HALF];
    if (!onIsland(p[0], p[1], 1.5)) continue;
    if (Math.max(Math.abs(p[0]), Math.abs(p[1])) <= PLAZA_HALF_OUT + 0.5) continue;
    if (buildings.some((b) => Math.hypot(p[0] - b.x, p[1] - b.z) <= b.footprint + 1.2)) continue;
    if (segs.some((s) => distToSegment(p, s) < 1.1)) continue;
    if (pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < minGap)) continue;
    pts.push(p);
  }
  return pts;
}
