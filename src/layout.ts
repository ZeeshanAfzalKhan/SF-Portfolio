import { distToSegment, pathSegments } from './paths';
import { ISLAND_RADIUS, PLAZA_OUTER } from './village';

// Pure placement helpers shared by the scene: where the grass ends, where the
// paths run, and where the edge landmarks stand. No three.js here.

/** Wobbly coastline: radius multiplier for a standard angle atan2(z, x). */
export const coast = (a: number) => 1 + 0.045 * Math.sin(3 * a + 0.4) + 0.03 * Math.sin(7 * a + 1.3) + 0.015 * Math.sin(13 * a);

/** Island-angle convention used by village.ts: x = r·sin(a), z = r·cos(a), a in degrees. */
export const polar = (r: number, deg: number): [number, number] => [
  r * Math.sin((deg * Math.PI) / 180),
  r * Math.cos((deg * Math.PI) / 180),
];

/** Half the width of a path strip (the strips are 1.3 wide). */
export const PATH_HALF_W = 0.65;

const SEGMENTS = pathSegments();

/** True if (x, z) lies at least `margin` inside the wobbly grass edge. */
export function onLawn(x: number, z: number, margin = 0): boolean {
  return Math.hypot(x, z) + margin < ISLAND_RADIUS * coast(Math.atan2(z, x));
}

/** True if (x, z) is open lawn: `margin` inside the coast and clear of the plaza ring and every path strip. */
export function onOpenLawn(x: number, z: number, margin = 0): boolean {
  return (
    onLawn(x, z, margin) &&
    Math.hypot(x, z) - margin > PLAZA_OUTER + 0.1 &&
    SEGMENTS.every((s) => distToSegment([x, z], s) > PATH_HALF_W + margin)
  );
}

/** Edge landmarks: the windmill's ground position, and the compass angle the dock runs out along. */
export const WINDMILL = polar(14.8, 350);
export const DOCK_ANGLE = 35;
