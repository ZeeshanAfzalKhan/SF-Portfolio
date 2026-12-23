import { describe, expect, test } from 'vitest';
import { DROP_TIME, INTRO_MAX_STEP, advanceIntro, buildingPose, clickResponse, dropPose, easeOutBack, easeOutBounce, introDelay, landedCount, squash } from './anim';

test('dropPose', () => {
  expect(dropPose(-0.1)).toMatchObject({ scale: 0, landed: false });
  expect(dropPose(0).y).toBeCloseTo(12);
  expect(dropPose(0.7)).toMatchObject({ y: 0, scale: 1, landed: true });
});
test('squash settles', () => {
  expect(squash(0.1).sy).toBeLessThan(1);
  expect(squash(0.6)).toEqual({ sx: 1, sy: 1 });
});
test('easings hit the endpoints', () => {
  for (const f of [easeOutBounce, easeOutBack]) { expect(f(0)).toBeCloseTo(0); expect(f(1)).toBeCloseTo(1); }
});

describe('intro timing', () => {
  test('buildings start 0.3 s after the start, 0.12 s apart', () => {
    expect(introDelay(0)).toBeCloseTo(0.3);
    expect(introDelay(5)).toBeCloseTo(0.9);
  });

  test('buildingPose drops each building after its own delay', () => {
    expect(buildingPose(0.2, 0, false)).toMatchObject({ scale: 0, landed: false });
    expect(buildingPose(0.3, 0, false).y).toBeCloseTo(12);
    expect(buildingPose(0.3 + DROP_TIME, 0, false)).toMatchObject({ y: 0, scale: 1, landed: true });
    expect(buildingPose(0.3 + DROP_TIME, 1, false).landed).toBe(false);
  });

  test('with reduced motion every building stands at once, with no drop', () => {
    expect(buildingPose(0, 14, true)).toEqual({ y: 0, scale: 1, landed: true });
    expect(landedCount(0, 15, true)).toBe(15);
  });

  test('landedCount counts the buildings down so far, in order', () => {
    expect(landedCount(0, 15, false)).toBe(0);
    expect(landedCount(0.3 + DROP_TIME, 15, false)).toBe(1);
    expect(landedCount(0.3 + 0.12 * 2 + DROP_TIME + 0.01, 15, false)).toBe(3);
    expect(landedCount(100, 15, false)).toBe(15);
  });

  test('a landing squash is smaller than a click squash', () => {
    expect(squash(0.05, 0.5).sy).toBeGreaterThan(squash(0.05).sy);
    expect(squash(0.05, 0.5).sy).toBeLessThan(1);
  });
});

describe('intro clock', () => {
  test('stays unset until the village starts, and resets if it stops', () => {
    expect(advanceIntro(null, false, 0.016)).toBeNull();
    expect(advanceIntro(1.2, false, 0.016)).toBeNull();
  });

  test('starts at 0 on the first started frame, whatever that frame took', () => {
    expect(advanceIntro(null, true, 5)).toBe(0);
  });

  test('advances by the frame time, capped so a stall pauses the intro instead of skipping it', () => {
    expect(advanceIntro(0, true, 0.016)).toBeCloseTo(0.016);
    expect(advanceIntro(0.5, true, 5)).toBeCloseTo(0.5 + INTRO_MAX_STEP);
    expect(INTRO_MAX_STEP).toBeCloseTo(0.25);
  });

  test('runs at real speed on a slow device (a 10 fps frame counts in full)', () => {
    expect(advanceIntro(0.5, true, 0.1)).toBeCloseTo(0.6);
  });
});

describe('clickResponse', () => {
  test('a click on a landed building selects it, squashes and sparkles', () => {
    expect(clickResponse(0, true, false)).toEqual({ select: true, squash: true, sparkles: true });
  });

  test('with reduced motion it still selects, with no squash and no sparkles', () => {
    expect(clickResponse(0, true, true)).toEqual({ select: true, squash: false, sparkles: false });
  });

  test('a drag, or a building still in the air, does nothing', () => {
    const none = { select: false, squash: false, sparkles: false };
    expect(clickResponse(7, true, false)).toEqual(none);
    expect(clickResponse(0, false, false)).toEqual(none);
  });
});

describe('no allocations per frame', () => {
  test('buildingPose fills and returns the pose it is given', () => {
    const out = { y: -1, scale: -1, landed: false };
    expect(buildingPose(0.3 + DROP_TIME / 2, 0, false, out)).toBe(out);
    expect(out).toEqual(buildingPose(0.3 + DROP_TIME / 2, 0, false));
    expect(buildingPose(100, 0, false, out)).toBe(out);
    expect(out).toEqual({ y: 0, scale: 1, landed: true });
    expect(buildingPose(0, 0, true, out)).toBe(out);
    expect(buildingPose(0, 0, false, out)).toEqual({ y: 12, scale: 0, landed: false });
  });

  test('squash fills and returns the scale it is given', () => {
    const out = { sx: 0, sy: 0 };
    expect(squash(0.1, 1, out)).toBe(out);
    expect(out).toEqual(squash(0.1));
    expect(squash(5, 1, out)).toEqual({ sx: 1, sy: 1 });
  });
});
