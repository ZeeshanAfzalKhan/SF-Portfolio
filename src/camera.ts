import type { BuildingDef } from './village';

// Pure camera math (no three.js). Y is up. `camDir` is the unit vector from the
// target to the camera, so camera position = target + camDir * distance.
export type Vec3 = [number, number, number];

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const UP: Vec3 = [0, 1, 0];

export const HOME_DIR: Vec3 = normalize([1, 1.1, 1]);

/** Camera-right for a camera looking along -camDir. */
export const rightOf = (camDir: Vec3): Vec3 =>
  normalize(cross([-camDir[0], -camDir[1], -camDir[2]], UP));

/** Camera screen-up (perpendicular to the view direction, tilted toward world up). */
export const screenUpOf = (camDir: Vec3): Vec3 =>
  cross(rightOf(camDir), [-camDir[0], -camDir[1], -camDir[2]]);

const BASE_ASPECT = 16 / 9;

/** Home camera distance: 40 at 16:9, growing (sub-linearly) for narrower screens, max 60. */
export function framingDistance(aspect: number): number {
  const a = Math.max(aspect, 0.01);
  const d = 40 * Math.pow(Math.max(BASE_ASPECT / a, 1), 0.75);
  return Math.min(d, 60);
}

const PANEL_W = 420;
const DESKTOP_MIN_W = 900;
const SHEET_FRACTION = 0.55;

export function focusPose(
  b: BuildingDef,
  camDir: Vec3,
  fovDeg: number,
  viewport: { w: number; h: number },
): { target: Vec3; position: Vec3 } {
  const dist = b.kind === 'keep' ? 24 : 17;
  const visibleH = 2 * dist * Math.tan((fovDeg * Math.PI) / 360);
  const aspect = viewport.w / viewport.h;
  const base: Vec3 = [b.x, b.height * 0.35, b.z];
  let shift: Vec3;
  if (viewport.w >= DESKTOP_MIN_W) {
    // Side panel on the right: move the target right so the building appears left of centre.
    const amount = (visibleH * aspect * (PANEL_W / 2)) / viewport.w;
    const r = rightOf(camDir);
    shift = [r[0] * amount, r[1] * amount, r[2] * amount];
  } else {
    // Bottom sheet: move the target down so the building sits in the top 45%.
    const amount = visibleH * (SHEET_FRACTION / 2);
    const u = screenUpOf(camDir);
    shift = [-u[0] * amount, -u[1] * amount, -u[2] * amount];
  }
  const target: Vec3 = [base[0] + shift[0], base[1] + shift[1], base[2] + shift[2]];
  const position: Vec3 = [
    target[0] + camDir[0] * dist,
    target[1] + camDir[1] * dist,
    target[2] + camDir[2] * dist,
  ];
  return { target, position };
}

/**
 * True if, seen along `camDir`, building `b` stands behind the Keep: farther
 * from the camera than the Keep, and close enough to the camera-to-Keep line
 * (on the ground plane) that the Keep's bulk covers it.
 */
export function hiddenBehindKeep(b: BuildingDef, keep: BuildingDef, camDir: Vec3 = HOME_DIR): boolean {
  const len = Math.hypot(camDir[0], camDir[2]) || 1;
  const [vx, vz] = [camDir[0] / len, camDir[2] / len];
  const [dx, dz] = [b.x - keep.x, b.z - keep.z];
  const towardCamera = dx * vx + dz * vz;
  const offLine = Math.abs(dx * vz - dz * vx);
  return towardCamera < 0 && offLine < keep.footprint + b.footprint;
}

/** A pointer movement of 6 px or less counts as a click, not a drag. */
export const isClick = (deltaPx: number): boolean => deltaPx <= 6;

/** Keep the orbit target over the island (horizontal radius only). */
export function clampTarget(t: Vec3, maxR = 16): Vec3 {
  const r = Math.hypot(t[0], t[2]);
  if (r <= maxR) return [t[0], t[1], t[2]];
  const k = maxR / r;
  return [t[0] * k, t[1], t[2] * k];
}
