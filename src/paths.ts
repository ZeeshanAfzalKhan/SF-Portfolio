import { rng } from './rng';
import {
  buildings, destinations, doorPoint, ISLAND_RADIUS, PLAZA_OUTER, PLAZA_WALK,
  type BuildingDef,
} from './village';

type Pt = [number, number];

/** Path strips from the plaza edge out to each building's door. */
export function pathSegments(): Array<{ from: Pt; to: Pt }> {
  return destinations.map((b) => {
    const to = doorPoint(b);
    const len = Math.hypot(to[0], to[1]) || 1;
    return { from: [(to[0] / len) * PLAZA_OUTER, (to[1] / len) * PLAZA_OUTER] as Pt, to };
  });
}

const angleOf = (x: number, z: number) => Math.atan2(x, z);
const onRing = (a: number): Pt => [PLAZA_WALK * Math.sin(a), PLAZA_WALK * Math.cos(a)];

/** Door A, onto the plaza ring, round the shorter way (clear of the Keep), off to door B. */
export function routeBetween(a: BuildingDef, b: BuildingDef): Pt[] {
  const da = doorPoint(a);
  const db = doorPoint(b);
  const a0 = angleOf(...da);
  const a1 = angleOf(...db);
  let delta = a1 - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  const steps = Math.max(1, Math.ceil(Math.abs(delta) / ((10 * Math.PI) / 180)));
  const route: Pt[] = [da];
  for (let i = 0; i <= steps; i++) route.push(onRing(a0 + (delta * i) / steps));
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
    const r = PLAZA_OUTER + 0.5 + rand() * (ISLAND_RADIUS - 1.5 - (PLAZA_OUTER + 0.5));
    const ang = rand() * Math.PI * 2;
    const p: Pt = [r * Math.sin(ang), r * Math.cos(ang)];
    if (r <= PLAZA_OUTER + 0.5 || r >= ISLAND_RADIUS - 1.5) continue;
    if (buildings.some((b) => Math.hypot(p[0] - b.x, p[1] - b.z) <= b.footprint + 1.2)) continue;
    if (segs.some((s) => distToSegment(p, s) < 1.1)) continue;
    if (pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < minGap)) continue;
    pts.push(p);
  }
  return pts;
}
