import { describe, expect, test } from 'vitest';
import { DPR_MAX, nextQuality, startQuality } from './quality';

describe('adaptive quality', () => {
  test('starts at the device pixel density, capped at 1.5', () => {
    expect(startQuality(1, false)).toEqual({ dpr: 1, effects: true });
    expect(startQuality(2, false)).toEqual({ dpr: DPR_MAX, effects: true });
    expect(startQuality(3, true)).toEqual({ dpr: DPR_MAX, effects: false });
  });

  test('slow frames lower the sharpness first, then drop the effects', () => {
    let q = startQuality(2, false);
    q = nextQuality(q, 'down', 2);
    expect(q).toEqual({ dpr: 1.25, effects: true });
    q = nextQuality(q, 'down', 2);
    expect(q).toEqual({ dpr: 1, effects: true });
    q = nextQuality(q, 'down', 2);
    expect(q).toEqual({ dpr: 1, effects: false });
    expect(nextQuality(q, 'down', 2)).toEqual(q);
  });

  test('fast frames raise the sharpness back, never past the device or the cap, and keep effects off once dropped', () => {
    expect(nextQuality({ dpr: 1, effects: true }, 'up', 2)).toEqual({ dpr: 1.25, effects: true });
    expect(nextQuality({ dpr: 1, effects: true }, 'up', 1)).toEqual({ dpr: 1, effects: true });
    expect(nextQuality({ dpr: DPR_MAX, effects: true }, 'up', 3)).toEqual({ dpr: DPR_MAX, effects: true });
    expect(nextQuality({ dpr: 1, effects: false }, 'up', 2)).toEqual({ dpr: 1.25, effects: false });
  });

  test('a swinging frame rate settles on the cheapest setting', () => {
    expect(nextQuality({ dpr: 1.5, effects: true }, 'fallback', 2)).toEqual({ dpr: 1, effects: false });
  });
});
