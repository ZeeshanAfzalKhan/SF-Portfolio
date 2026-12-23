import { buildingById, ISLAND_HALF, type BuildingDef } from './village';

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

const BASE_FOV = 35;
const WIDE_FOV = 62;
/** Below this aspect the field of view widens to keep the horizontal view of a 4:3 screen. */
const FOV_ASPECT = 4 / 3;

/**
 * Vertical field of view for a screen shape: 35° on landscape screens. On
 * narrower ones it widens (up to 62°) to keep the 4:3 horizontal view, since
 * the 60-unit zoom limit alone can't keep the side labels on a phone.
 */
export function homeFov(aspect: number): number {
  const a = Math.max(aspect, 0.01);
  if (a >= FOV_ASPECT) return BASE_FOV;
  const t = (Math.tan((BASE_FOV * Math.PI) / 360) * FOV_ASPECT) / a;
  return Math.min((2 * Math.atan(t) * 180) / Math.PI, WIDE_FOV);
}

/** Half the island's width across the screen from the home corner, sand and a little water included. */
const ISLAND_SCREEN_HALF = 25;
const HOME_MIN_DIST = 54;
const MAX_DIST = 60;

/**
 * Home camera distance: 54 on landscape screens (the whole island, dock and
 * boat included), pulled back for narrower screens until the island's width
 * fits, but never past the 60 zoom limit.
 */
export function framingDistance(aspect: number): number {
  const a = Math.max(aspect, 0.01);
  const tanH = Math.tan((homeFov(a) * Math.PI) / 360) * a;
  return Math.min(Math.max(ISLAND_SCREEN_HALF / tanH, HOME_MIN_DIST), MAX_DIST);
}

export interface Pose {
  target: Vec3;
  position: Vec3;
}

/**
 * How far the home target sits from the island centre toward the camera. The
 * near corner (dock and boat) is much closer to the camera than the far one,
 * so aiming a little forward centres the island on screen.
 */
const HOME_AIM = 8.5;

const HOME_TARGET: Vec3 = (() => {
  const h = Math.hypot(HOME_DIR[0], HOME_DIR[2]);
  return [(HOME_DIR[0] / h) * HOME_AIM, 0, (HOME_DIR[2] / h) * HOME_AIM];
})();

/** Home target, moved `d` out along HOME_DIR. */
const alongHome = (d: number): Pose => ({
  target: [...HOME_TARGET],
  position: [HOME_TARGET[0] + HOME_DIR[0] * d, HOME_DIR[1] * d, HOME_TARGET[2] + HOME_DIR[2] * d],
});

/** The home view for a screen shape: target, camera position and field of view. */
export function homePose(aspect: number): Pose & { fov: number } {
  return { ...alongHome(framingDistance(aspect)), fov: homeFov(aspect) };
}

/** Before start the camera waits this far out, the island small under the splash. */
export const PARK_DISTANCE = 70;

/** The parked view: 70 out along HOME_DIR, aimed like the home view, so the fly-in is a straight dolly. */
export const parkedPose = (): Pose => alongHome(PARK_DISTANCE);

/** Longest frame a flight counts, so a stall (e.g. shader compiles) slows it rather than skipping it. */
const FLIGHT_MAX_DT = 0.25;
const FLIGHT_RATE = 3.5;
const FLIGHT_DONE = 0.05;

const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const dist3 = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * One frame of a camera flight: target and position each move k = 1 − exp(−3.5·dt)
 * of the way to the goal (k = 1 with reduced motion). Within 0.05 of the goal
 * they snap to it and the flight is done.
 */
export function flightStep(cur: Pose, goal: Pose, dt: number, reduced: boolean): { pose: Pose; done: boolean } {
  const k = reduced ? 1 : 1 - Math.exp(-FLIGHT_RATE * Math.min(Math.max(dt, 0), FLIGHT_MAX_DT));
  const pose = { target: lerp3(cur.target, goal.target, k), position: lerp3(cur.position, goal.position, k) };
  if (dist3(pose.target, goal.target) <= FLIGHT_DONE && dist3(pose.position, goal.position) <= FLIGHT_DONE) {
    return { pose: goal, done: true };
  }
  return { pose, done: false };
}

/** Building panel geometry (src/ui/Panel.tsx and styles.css follow these): a 420 px right drawer from 900 px wide, a bottom sheet 55% of the height below that. */
export const PANEL_W = 420;
export const DESKTOP_MIN_W = 900;
export const SHEET_FRACTION = 0.55;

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

/** How far inside the island's edge the orbit target may go. */
const TARGET_MARGIN = 3;

/** Keep the orbit target over the square island: each of x and z within ISLAND_HALF − 3. Y is left alone. */
export function clampTarget(t: Vec3, half = ISLAND_HALF - TARGET_MARGIN): Vec3 {
  const c = (v: number) => Math.min(Math.max(v, -half), half);
  return [c(t[0]), t[1], c(t[2])];
}

/** What the camera is framing: the home view, a building id, or nothing (the visitor moved it). */
export type Framing = 'home' | string | null;

/** The pose for a framing on a screen of this size, at that screen's field of view (homeFov). */
export function framedPose(framing: Framing, viewport: { w: number; h: number }): Pose | null {
  const aspect = viewport.w / viewport.h;
  if (framing === 'home') {
    const { target, position } = homePose(aspect);
    return { target, position };
  }
  const b = buildingById(framing);
  return b ? focusPose(b, HOME_DIR, homeFov(aspect), viewport) : null;
}

/**
 * Whether a store change starts a flight, and to what: on start, home (or the
 * building already selected); after that, every new selection (selectSeq
 * changed), even of the same building. Deselecting starts nothing.
 */
export function nextFraming(
  state: { started: boolean; selected: string | null; selectSeq: number },
  seen: { started: boolean; selectSeq: number },
): Framing | undefined {
  if (!state.started) return undefined;
  if (!seen.started) return state.selected ?? 'home';
  if (state.selectSeq !== seen.selectSeq && state.selected) return state.selected;
  return undefined;
}
