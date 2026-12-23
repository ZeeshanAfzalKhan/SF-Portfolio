// Pure animation curves and rules for the buildings (no three.js, no React).
import { isClick } from '../camera';

/** Bounces to rest at 1, like a ball dropped on the ground. */
export function easeOutBounce(t: number): number {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
}

/** Overshoots past 1 a little, then settles back. */
export function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/** How long one building takes to drop in. */
export const DROP_TIME = 0.7;
const DROP_HEIGHT = 12;

export type Pose = { y: number; scale: number; landed: boolean };

const LANDED: Pose = { y: 0, scale: 1, landed: true };

const setPose = (out: Pose, y: number, scale: number, landed: boolean): Pose => {
  out.y = y;
  out.scale = scale;
  out.landed = landed;
  return out;
};

/**
 * A building's drop-in: falls from y 12 and grows from 0.3 to full size over 0.7 s, then stands.
 * Writes into `out` when given (the frame loop reuses one), else into a new pose.
 */
export function dropPose(tSinceStart: number, out: Pose = { ...LANDED }): Pose {
  if (tSinceStart < 0) return setPose(out, DROP_HEIGHT, 0, false);
  if (tSinceStart >= DROP_TIME) return setPose(out, 0, 1, true);
  const k = tSinceStart / DROP_TIME;
  return setPose(out, DROP_HEIGHT * (1 - easeOutBounce(k)), 0.3 + 0.7 * easeOutBack(k), false);
}

/**
 * The longest step the intro clock takes in one frame. A shader-compile stall
 * (seconds long) only moves the intro a quarter second instead of skipping it,
 * while a slow device (down to 4 fps) still plays it at real speed.
 */
export const INTRO_MAX_STEP = 0.25;

/**
 * One frame of the intro clock: unset (null) until the village starts, 0 on the
 * first started frame, then the frame time added, capped at INTRO_MAX_STEP.
 */
export function advanceIntro(prev: number | null, started: boolean, dt: number): number | null {
  if (!started) return null;
  return prev === null ? 0 : prev + Math.min(dt, INTRO_MAX_STEP);
}

/** Seconds after the start before building number `order` begins to drop. */
export const introDelay = (order: number): number => 0.3 + order * 0.12;

/** Pose of building `order`, `t` seconds after the village started (into `out` if given). Reduced motion skips the drop. */
export function buildingPose(t: number, order: number, reduced: boolean, out: Pose = { ...LANDED }): Pose {
  return reduced ? setPose(out, 0, 1, true) : dropPose(t - introDelay(order), out);
}

/** How many of `n` buildings (orders 0..n-1) have landed `t` seconds after the start. */
export function landedCount(t: number, n: number, reduced: boolean): number {
  if (reduced) return n;
  let count = 0;
  while (count < n && t - introDelay(count) >= DROP_TIME) count++;
  return count;
}

const SQUASH_TIME = 0.6;

export type Squash = { sx: number; sy: number };

/**
 * Squash and stretch after a click (or, with a smaller `amount`, a landing):
 * squashed flat at first, then a wobble that dies away to rest within 0.6 s.
 * Writes into `out` when given.
 */
export function squash(tSinceClick: number, amount = 1, out: Squash = { sx: 1, sy: 1 }): Squash {
  let d = 0;
  if (tSinceClick >= 0 && tSinceClick < SQUASH_TIME) {
    const k = tSinceClick / SQUASH_TIME;
    d = 0.22 * amount * (1 - k) * (1 - k) * Math.cos(tSinceClick * Math.PI * 2 * 1.8);
  }
  out.sx = 1 + d * 0.6;
  out.sy = 1 - d;
  return out;
}

/**
 * What a click on a building does: a click (not a drag) on a landed building
 * selects it, with a squash and sparkles unless the visitor prefers reduced motion.
 */
export function clickResponse(deltaPx: number, landed: boolean, reduced: boolean) {
  const select = landed && isClick(deltaPx);
  return { select, squash: select && !reduced, sparkles: select && !reduced };
}
