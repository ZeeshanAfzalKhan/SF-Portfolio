import { describe, expect, test } from 'vitest';
import { buildingById, buildings, ISLAND_HALF } from './village';
import { DOCK_ANGLE, islandOutline, polar } from './layout';
import {
  HOME_DIR,
  PARK_DISTANCE,
  type Pose,
  type Vec3,
  clampTarget,
  dot,
  flightStep,
  focusPose,
  framedPose,
  framingDistance,
  hiddenBehindKeep,
  homeFov,
  homePose,
  isClick,
  nextFraming,
  parkedPose,
  rightOf,
  screenUpOf,
  sub,
} from './camera';

const len = (v: Vec3) => Math.hypot(v[0], v[1], v[2]);

/** Where a world point lands on screen, in normalised device coords (−1..1 both ways). */
function project(p: Vec3, pose: Pose, fovDeg: number, aspect: number): [number, number] {
  const d = sub(pose.position, pose.target);
  const camDir: Vec3 = [d[0] / len(d), d[1] / len(d), d[2] / len(d)];
  const fwd: Vec3 = [-camDir[0], -camDir[1], -camDir[2]];
  const v = sub(p, pose.position);
  const depth = dot(v, fwd);
  const t = Math.tan((fovDeg * Math.PI) / 360);
  return [dot(v, rightOf(camDir)) / (depth * t * aspect), dot(v, screenUpOf(camDir)) / (depth * t)];
}

describe('camera math', () => {
  test('isClick', () => {
    expect(isClick(0)).toBe(true);
    expect(isClick(6)).toBe(true);
    expect(isClick(7)).toBe(false);
  });
  test('home distance stays inside the zoom limits on every screen shape', () => {
    for (const a of [0.3, 390 / 844, 0.75, 1, 4 / 3, 1.6, 16 / 9, 2.4, 3]) {
      expect(framingDistance(a)).toBeGreaterThanOrEqual(12);
      expect(framingDistance(a)).toBeLessThanOrEqual(60);
    }
    expect(framingDistance(390 / 844)).toBeGreaterThanOrEqual(framingDistance(16 / 9));
  });
  test('the field of view is 35° on landscape screens and widens (up to 62°) on narrow ones', () => {
    expect(homeFov(16 / 9)).toBe(35);
    expect(homeFov(1440 / 900)).toBe(35);
    expect(homeFov(4 / 3)).toBeCloseTo(35, 5);
    expect(homeFov(1)).toBeGreaterThan(35);
    expect(homeFov(390 / 844)).toBeGreaterThan(homeFov(1));
    expect(homeFov(0.2)).toBeLessThanOrEqual(62);
  });
  test('desktop focus shifts target to camera-right, mobile shifts it down', () => {
    const b = buildingById('forge')!;
    const desk = focusPose(b, HOME_DIR, 35, { w: 1440, h: 900 });
    const mob = focusPose(b, HOME_DIR, 35, { w: 390, h: 844 });
    expect(dot(sub(desk.target, [b.x, 0, b.z]), rightOf(HOME_DIR))).toBeGreaterThan(0);
    expect(dot(sub(mob.target, [b.x, 0, b.z]), screenUpOf(HOME_DIR))).toBeLessThan(0);
  });
});

describe('clampTarget keeps the view over the square island', () => {
  const B = ISLAND_HALF - 3;
  test('points over the island are untouched, even near a corner', () => {
    expect(clampTarget([5, 1, -13])).toEqual([5, 1, -13]);
    expect(clampTarget([13, 0, 13])).toEqual([13, 0, 13]);
  });
  test('each axis is clamped on its own, so the square corners stay reachable', () => {
    expect(clampTarget([30, 2, 0])).toEqual([B, 2, 0]);
    expect(clampTarget([20, 0, 20])).toEqual([B, 0, B]);
    expect(clampTarget([-40, 0, 3])).toEqual([-B, 0, 3]);
  });
  test('every focus target is already inside the bound', () => {
    for (const b of buildings) {
      for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
        const { target } = focusPose(b, HOME_DIR, homeFov(vp.w / vp.h), vp);
        expect(clampTarget(target)).toEqual(target);
      }
    }
  });
});

describe('home view', () => {
  test('pose sits along HOME_DIR at the framing distance, looking at a point just toward the camera', () => {
    const a = 1440 / 900;
    const pose = homePose(a);
    const d = sub(pose.position, pose.target);
    expect(len(d)).toBeCloseTo(framingDistance(a), 5);
    expect(dot(d, HOME_DIR) / len(d)).toBeCloseTo(1, 5);
    expect(pose.target[1]).toBe(0);
    expect(dot(pose.target, HOME_DIR)).toBeGreaterThan(0);
    expect(pose.fov).toBe(homeFov(a));
  });

  test('at 1440×900 the whole island fits, dock and boat included, without much empty space', () => {
    const a = 1440 / 900;
    const pose = homePose(a);
    const at = (p: Vec3) => project(p, pose, pose.fov, a);
    const sand = islandOutline(1.6, 96).map(([x, z]) => at([x, 0, z]));
    const [dx, dz] = polar(27, DOCK_ANGLE);
    const [bx, bz] = polar(26, 31);
    const tops = buildings.map((b) => at([b.x, b.height + 0.6, b.z]));
    for (const [x, y] of [...sand, ...tops, at([dx, 1.5, dz]), at([bx, 1.9, bz])]) {
      expect(Math.abs(x)).toBeLessThanOrEqual(0.97);
      expect(Math.abs(y)).toBeLessThanOrEqual(0.97);
    }
    const ys = sand.map(([, y]) => y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(1.5);
  });

  test('at 390×844 every label anchor stays well inside the screen sides', () => {
    const a = 390 / 844;
    const pose = homePose(a);
    for (const b of buildings) {
      const [x, y] = project([b.x, b.height, b.z], pose, pose.fov, a);
      expect(Math.abs(x), b.id).toBeLessThanOrEqual(0.6);
      expect(Math.abs(y), b.id).toBeLessThan(0.9);
    }
  });

  test('before start the camera is parked 70 out along HOME_DIR, aimed like the home view', () => {
    const p = parkedPose();
    const d = sub(p.position, p.target);
    expect(p.target).toEqual(homePose(16 / 9).target);
    expect(p.target).toEqual(homePose(390 / 844).target);
    expect(len(d)).toBeCloseTo(PARK_DISTANCE, 5);
    expect(PARK_DISTANCE).toBe(70);
    expect(dot(d, HOME_DIR) / len(d)).toBeCloseTo(1, 5);
  });
});

describe('framedPose: the pose for what the camera frames, rebuilt for the current screen', () => {
  const viewports = [{ w: 390, h: 844 }, { w: 844, h: 390 }, { w: 1440, h: 900 }];
  test('a focused building’s base stays in view at the field of view for that screen', () => {
    for (const vp of viewports) {
      const a = vp.w / vp.h;
      for (const b of buildings) {
        const pose = framedPose(b.id, vp)!;
        expect(pose).toEqual(focusPose(b, HOME_DIR, homeFov(a), vp));
        const [x, y] = project([b.x, 0, b.z], pose, homeFov(a), a);
        expect(Math.abs(x), `${b.id} at ${vp.w}×${vp.h}`).toBeLessThan(1);
        expect(Math.abs(y), `${b.id} at ${vp.w}×${vp.h}`).toBeLessThan(1);
      }
    }
  });
  test('home is the home pose; nothing framed (after a pan) gives nothing', () => {
    const { target, position } = homePose(844 / 390);
    expect(framedPose('home', { w: 844, h: 390 })).toEqual({ target, position });
    expect(framedPose(null, { w: 844, h: 390 })).toBeNull();
    expect(framedPose('nope', { w: 844, h: 390 })).toBeNull();
  });
});

describe('nextFraming: when the rig starts a flight', () => {
  const idle = { started: false, selectSeq: 0 };
  test('nothing before start', () => {
    expect(nextFraming({ started: false, selected: 'forge', selectSeq: 1 }, idle)).toBeUndefined();
  });
  test('on start: home, or the building already selected', () => {
    expect(nextFraming({ started: true, selected: null, selectSeq: 0 }, idle)).toBe('home');
    expect(nextFraming({ started: true, selected: 'forge', selectSeq: 1 }, idle)).toBe('forge');
  });
  test('every selection flies, including the same building again', () => {
    const seen = { started: true, selectSeq: 1 };
    expect(nextFraming({ started: true, selected: 'forge', selectSeq: 2 }, seen)).toBe('forge');
    expect(nextFraming({ started: true, selected: 'forge', selectSeq: 3 }, { started: true, selectSeq: 2 })).toBe('forge');
  });
  test('deselecting or an unchanged count starts no flight', () => {
    const seen = { started: true, selectSeq: 2 };
    expect(nextFraming({ started: true, selected: null, selectSeq: 2 }, seen)).toBeUndefined();
    expect(nextFraming({ started: true, selected: 'forge', selectSeq: 2 }, seen)).toBeUndefined();
  });
});

describe('flightStep', () => {
  const from: Pose = { target: [0, 0, 0], position: [0, 0, 10] };
  const to: Pose = { target: [10, 0, 0], position: [10, 0, 10] };

  test('moves a fraction k = 1 − exp(−3.5·dt) of the way', () => {
    const { pose, done } = flightStep(from, to, 0.1, false);
    const k = 1 - Math.exp(-0.35);
    expect(done).toBe(false);
    expect(pose.target[0]).toBeCloseTo(10 * k, 6);
    expect(pose.position[0]).toBeCloseTo(10 * k, 6);
    expect(pose.position[2]).toBeCloseTo(10, 6);
  });
  test('snaps and stops once within 0.05', () => {
    const near: Pose = { target: [9.97, 0, 0], position: [9.97, 0, 10] };
    expect(flightStep(near, to, 1 / 60, false)).toEqual({ pose: to, done: true });
  });
  test('reduced motion jumps straight there', () => {
    expect(flightStep(from, to, 1 / 60, true)).toEqual({ pose: to, done: true });
  });
  test('a long stalled frame does not swallow the whole flight', () => {
    const { pose, done } = flightStep(from, to, 5, false);
    expect(done).toBe(false);
    expect(pose.target[0]).toBeLessThan(9);
  });
  test('does not mutate its inputs', () => {
    const cur: Pose = { target: [0, 0, 0], position: [0, 0, 10] };
    flightStep(cur, to, 0.1, false);
    expect(cur).toEqual({ target: [0, 0, 0], position: [0, 0, 10] });
  });
});

describe('hidden behind the Keep from the home view', () => {
  const keep = buildingById('keep')!;
  // Same convention as village.ts: x = r·sin(a), z = r·cos(a).
  const at = (r: number, deg: number, footprint: number) => ({
    ...buildingById('monument')!,
    x: r * Math.sin((deg * Math.PI) / 180),
    z: r * Math.cos((deg * Math.PI) / 180),
    footprint,
  });
  test('a spot straight behind the Keep is hidden, one in front or off to the side is not', () => {
    expect(hiddenBehindKeep(at(9.5, 245, 1.6), keep, HOME_DIR)).toBe(true);
    expect(hiddenBehindKeep(at(9.5, 225, 1.6), keep, HOME_DIR)).toBe(true);
    expect(hiddenBehindKeep(at(9.5, 45, 1.6), keep, HOME_DIR)).toBe(false);
    expect(hiddenBehindKeep(at(9.5, 135, 1.6), keep, HOME_DIR)).toBe(false);
    // Behind the Keep but well off to the side of the camera's line: still in view.
    expect(hiddenBehindKeep(at(9.5, 285, 1.6), keep, HOME_DIR)).toBe(false);
  });
  test('the Trophy Monument is in view', () => {
    expect(hiddenBehindKeep(buildingById('monument')!, keep, HOME_DIR)).toBe(false);
  });
});
