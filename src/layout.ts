import { distToSegment, pathSegments } from './paths';
import { CORNER_R, ISLAND_HALF, PLAZA_HALF_OUT } from './village';

// Pure placement helpers shared by the scene: the island's shape, where the
// grass ends, where the paths run, and where the edge landmarks stand. No three.js here.
//
// paths.ts imports the shape helpers from here and this module imports the path
// lanes from paths.ts, so nothing at the top level of this file may call into
// paths.ts (the lanes are read lazily, on the first onOpenLawn call).

export type Pt = [number, number];

/** Signed distance from (x, z) to a centred square of half-side `half` with corners rounded by `r` (negative inside). */
export function roundedSquareSdf(x: number, z: number, half: number, r: number): number {
  const qx = Math.abs(x) - (half - r);
  const qz = Math.abs(z) - (half - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

/** Small deterministic in-and-out of the coast at (x, z), by angle round the centre. Always within ±0.33. */
export function edgeWobble(x: number, z: number): number {
  const a = Math.atan2(z, x);
  return 0.14 * Math.sin(3 * a + 0.4) + 0.12 * Math.sin(7 * a + 1.3) + 0.07 * Math.sin(13 * a + 0.2);
}

/** True if (x, z) lies at least `margin` inside the wobbly grass edge. */
export function onIsland(x: number, z: number, margin = 0): boolean {
  return roundedSquareSdf(x, z, ISLAND_HALF, CORNER_R) - edgeWobble(x, z) + margin < 0;
}

/**
 * Distance from the centre to the edge of a centred square of half-side `half`
 * along the unit direction (dx, dz). With `cornerR`, the square's corners are rounded.
 */
export function squareEdgeDistance(dx: number, dz: number, half: number, cornerR = 0): number {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const t = half / Math.max(ax, az);
  if (t * Math.min(ax, az) <= half - cornerR) return t;
  // The ray leaves through a rounded corner: the far root of |t·a − c| = cornerR.
  const c = half - cornerR;
  const ac = (ax + az) * c;
  return ac + Math.sqrt(ac * ac - 2 * c * c + cornerR * cornerR);
}

/**
 * The wobbly rounded-square coast grown outward by `offset` (shrunk if negative),
 * as `segments` points spaced evenly round the base square, counter-clockwise by
 * angle atan2(z, x). Points are [x, z].
 */
export function islandOutline(offset: number, segments: number): Pt[] {
  const L = ISLAND_HALF - CORNER_R;
  const arc = (Math.PI / 2) * CORNER_R;
  const side = 2 * L + arc;
  const pts: Pt[] = [];
  for (let i = 0; i < segments; i++) {
    const s = (i / segments) * 4 * side;
    const k = Math.floor(s / side);
    const t = s - k * side;
    // Side 0 runs up the +x edge, then round the (+x, +z) corner; the others are it turned by k·90°.
    let px: number, pz: number, nx: number, nz: number;
    if (t < 2 * L) {
      [px, pz, nx, nz] = [ISLAND_HALF, -L + t, 1, 0];
    } else {
      const th = (t - 2 * L) / CORNER_R;
      [nx, nz] = [Math.cos(th), Math.sin(th)];
      [px, pz] = [L + CORNER_R * nx, L + CORNER_R * nz];
    }
    for (let j = 0; j < k; j++) {
      [px, pz] = [-pz, px];
      [nx, nz] = [-nz, nx];
    }
    // On a corner, never pull in past the arc's centre, so deep inward offsets don't fold over.
    const grow = offset + edgeWobble(px, pz);
    const out = t < 2 * L ? grow : Math.max(grow, -CORNER_R);
    pts.push([px + nx * out, pz + nz * out]);
  }
  return pts;
}

/** Island-angle convention used by village.ts: x = r·sin(a), z = r·cos(a), a in degrees. */
export const polar = (r: number, deg: number): Pt => [
  r * Math.sin((deg * Math.PI) / 180),
  r * Math.cos((deg * Math.PI) / 180),
];

/** Half the width of an invisible walking lane (lanes are 1.3 wide). */
export const PATH_HALF_W = 0.65;

let segments: ReturnType<typeof pathSegments> | null = null;

/** True if (x, z) is open lawn: `margin` inside the coast and clear of the plaza square and every walking lane (invisible). */
export function onOpenLawn(x: number, z: number, margin = 0): boolean {
  segments ??= pathSegments();
  return (
    onIsland(x, z, margin) &&
    Math.max(Math.abs(x), Math.abs(z)) - margin > PLAZA_HALF_OUT + 0.1 &&
    segments.every((s) => distToSegment([x, z], s) > PATH_HALF_W + margin)
  );
}

/** Edge landmarks: the windmill's ground position, and the compass angle the dock runs out along. */
export const WINDMILL = polar(14.8, 350);
export const DOCK_ANGLE = 35;
