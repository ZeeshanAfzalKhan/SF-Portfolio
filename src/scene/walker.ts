// Pure walking rules for the villagers (no three.js, no React): moving along a
// route at walking pace, pausing at doors, choosing where to go next, turning
// smoothly, and popping in once the buildings have landed.
import type { Pt } from '../layout';
import { routeBetween } from '../paths';
import { buildings, destinations, doorPoint, type BuildingDef } from '../village';
import { DROP_TIME, easeOutBack, introDelay } from './anim';

/** Walking pace, units a second. */
export const WALK_SPEED = 1.3;
/** How long a villager stands at a door, in seconds. */
export const PAUSE_MIN = 1;
export const PAUSE_MAX = 3;
/** How quickly a villager turns to face where it is going (per second). */
export const TURN_RATE = 8;
/** Height of the walking bob. */
export const BOB_HEIGHT = 0.08;
/** The longest step one frame takes, so a loading stall doesn't teleport anyone. */
export const MAX_STEP = 0.1;

const TAU = Math.PI * 2;

/** The same angle, within ±π. */
export const wrapAngle = (a: number): number => a - TAU * Math.round(a / TAU);

/** Turns `current` part of the way to `target` over `dt`, always the short way round. */
export function easeAngle(current: number, target: number, dt: number, rate = TURN_RATE): number {
  const k = 1 - Math.exp(-rate * Math.max(dt, 0));
  return wrapAngle(current + wrapAngle(target - current) * k);
}

/** A pause at a door, from a random number in [0, 1): 1 to 3 seconds. */
export const pauseTime = (r: number): number => PAUSE_MIN + r * (PAUSE_MAX - PAUSE_MIN);

/** A polyline with its running length, ready to walk along. */
export type Track = { pts: Pt[]; cum: number[]; length: number };

export function track(pts: Pt[]): Track {
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, length: cum[cum.length - 1] };
}

/** The point `dist` along a track (clamped to its ends) and the unit direction of travel there. */
export function pointAlong(t: Track, dist: number): { p: Pt; dir: Pt } {
  const d = Math.min(Math.max(dist, 0), t.length);
  let i = 1;
  // The segment holding d, skipping any of zero length.
  while (i < t.pts.length - 1 && (t.cum[i] < d || t.cum[i] === t.cum[i - 1])) i++;
  const [a, b] = [t.pts[i - 1], t.pts[i]];
  const len = t.cum[i] - t.cum[i - 1];
  if (!b || len === 0) return { p: [...t.pts[t.pts.length - 1]] as Pt, dir: [0, 1] };
  const k = (d - t.cum[i - 1]) / len;
  const dir: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  return { p: k === 1 ? [b[0], b[1]] : [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dir };
}

/** Right-hand side of travel along (dx, dz): facing +z with y up, a villager's right is -x. */
const rightOf = (dx: number, dz: number): Pt => {
  const l = Math.hypot(dx, dz) || 1;
  return [-dz / l, dx / l];
};

/** The polyline moved `side` to the right of the direction of travel, so villagers keep to one side and pass each other. */
export function keepRight(pts: Pt[], side: number): Pt[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(i - 1, 0)];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    const [ax, az] = i > 0 ? rightOf(p[0] - a[0], p[1] - a[1]) : [0, 0];
    const [bx, bz] = i < pts.length - 1 ? rightOf(b[0] - p[0], b[1] - p[1]) : [0, 0];
    const [nx, nz] = rightOf(az + bz, -(ax + bx)); // (ax + bx, az + bz), normalised
    return [p[0] + nx * side, p[1] + nz * side];
  });
}

/** Where to go next: any door but this one, preferring doors no other villager stands at or is heading for. */
export function nextDestination(
  from: BuildingDef,
  rand: () => number,
  busy: BuildingDef[] = [],
  places: BuildingDef[] = destinations,
): BuildingDef {
  const others = places.filter((p) => p !== from);
  const free = others.filter((p) => !busy.includes(p));
  const pool = free.length ? free : others;
  return pool[Math.min(Math.floor(rand() * pool.length), pool.length - 1)];
}

/** Seeded starting doors: different doors while there are enough to go round. */
export function homesFor(count: number, rand: () => number): BuildingDef[] {
  const order = [...destinations];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return Array.from({ length: count }, (_, i) => order[i % order.length]);
}

export interface Walker {
  /** The door it last reached (where it stands while paused). */
  at: BuildingDef;
  /** The door it is walking to, or null while it pauses. */
  to: BuildingDef | null;
  route: Track | null;
  /** Distance walked along the route. */
  dist: number;
  /** Seconds of pause left. */
  wait: number;
  /** How far to the right of the route it keeps. */
  side: number;
  x: number;
  z: number;
  heading: number;
}

/** Facing from (x, z) towards (tx, tz), in the atan2(dx, dz) convention (0 faces +z). */
const facing = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

/** A villager standing at `home`'s door (to one side, as if it had just walked up), facing the building, for `wait` seconds. */
export function createWalker(home: BuildingDef, side: number, wait: number): Walker {
  const [dx, dz] = doorPoint(home);
  const [rx, rz] = rightOf(dx, dz); // arriving means walking outwards from the courtyard
  const [x, z] = [dx + rx * side, dz + rz * side];
  return { at: home, to: null, route: null, dist: 0, wait, side, x, z, heading: facing(x, z, home.x, home.z) };
}

/**
 * One frame (dt capped at MAX_STEP) of a villager's day: count down the pause at a
 * door, then set off for another door (`busy` lists doors other villagers hold),
 * walk the route round the courtyard, and on arriving pause again for 1-3 s.
 * Turns to face the way it walks, or the building while it waits. Mutates `w`.
 */
export function stepWalker(w: Walker, dt: number, rand: () => number, busy: BuildingDef[] = []): Walker {
  const step = Math.min(Math.max(dt, 0), MAX_STEP);
  let target: number;
  if (!w.to || !w.route) {
    w.wait -= step;
    if (w.wait <= 0) {
      const to = nextDestination(w.at, rand, busy);
      w.to = to;
      // Start from where it stands: the lane's own first point keeps right of the way
      // out, on the far side of the door from where it arrived (keeping right of the way in).
      const lane = keepRight(routeBetween(w.at, to), w.side);
      lane[0] = [w.x, w.z];
      w.route = track(lane);
      w.dist = 0;
      const { dir } = pointAlong(w.route, 0);
      target = Math.atan2(dir[0], dir[1]);
    } else {
      target = facing(w.x, w.z, w.at.x, w.at.z);
    }
  } else {
    w.dist = Math.min(w.dist + WALK_SPEED * step, w.route.length);
    const { p, dir } = pointAlong(w.route, w.dist);
    [w.x, w.z] = p;
    target = Math.atan2(dir[0], dir[1]);
    if (w.dist >= w.route.length) {
      w.at = w.to;
      w.to = null;
      w.route = null;
      w.dist = 0;
      w.wait = pauseTime(rand());
    }
  }
  w.heading = easeAngle(w.heading, target, step);
  return w;
}

/** How high the walking bob lifts a villager: |sin(10t)|·0.08 by time spent walking, nothing while it stands. */
export const walkerBob = (w: Walker): number =>
  w.to ? Math.abs(Math.sin((10 * w.dist) / WALK_SPEED)) * BOB_HEIGHT : 0;

/** When the last building lands, and how long each villager takes to pop in, one after another. */
const APPEAR_AT = introDelay(buildings.length - 1) + DROP_TIME;
const POP_TIME = 0.35;
const POP_GAP = 0.15;

/**
 * Size of villager `i` at intro time `t` (null before the start): nothing until
 * the last building has landed, then each pops in with a little overshoot.
 * With reduced motion they are simply there once the village starts.
 */
export function villagerScale(t: number | null, i: number, reduced: boolean): number {
  if (t === null) return 0;
  if (reduced) return 1;
  const k = (t - APPEAR_AT - i * POP_GAP) / POP_TIME;
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  return easeOutBack(k);
}

/** Floats per villager in poseChanged's memory. */
export const POSE_SIZE = 6;

/**
 * Whether villager `i`'s drawn pose (position, heading, sway, bob, size) differs
 * from the one remembered in `last` (POSE_SIZE floats each; start it filled with
 * NaN), remembering the new one. Frames where nobody moved skip the GPU upload.
 */
export function poseChanged(last: Float32Array, i: number, x: number, z: number, heading: number, sway: number, bob: number, s: number): boolean {
  const o = i * POSE_SIZE;
  const eps = 1e-5;
  const changed =
    !(Math.abs(last[o] - x) < eps) ||
    !(Math.abs(last[o + 1] - z) < eps) ||
    !(Math.abs(last[o + 2] - heading) < eps) ||
    !(Math.abs(last[o + 3] - sway) < eps) ||
    !(Math.abs(last[o + 4] - bob) < eps) ||
    !(Math.abs(last[o + 5] - s) < eps);
  if (changed) {
    last[o] = x;
    last[o + 1] = z;
    last[o + 2] = heading;
    last[o + 3] = sway;
    last[o + 4] = bob;
    last[o + 5] = s;
  }
  return changed;
}
