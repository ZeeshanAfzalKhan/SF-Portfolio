/** How sharp the canvas renders and whether the post effects run. */
export interface Quality {
  dpr: number;
  effects: boolean;
}

/** The sharpest the canvas renders: past 1.5x the extra pixels cost far more than they show. */
export const DPR_MAX = 1.5;
export const DPR_MIN = 1;
/** How far one step moves the pixel density. */
const DPR_STEP = 0.25;

/** Full sharpness up to DPR_MAX; touch-first devices start without the post effects. */
export function startQuality(deviceDpr: number, coarse: boolean): Quality {
  return { dpr: Math.max(DPR_MIN, Math.min(deviceDpr, DPR_MAX)), effects: !coarse };
}

/**
 * One step of adapting to the frame rate.
 * - down: lower the pixel density first; once it is at its floor, drop the post effects.
 * - up: raise the pixel density back toward the device's (effects stay off once dropped,
 *   so the look doesn't flicker between the two).
 * - fallback (the frame rate keeps swinging): settle on the cheapest setting.
 */
export function nextQuality(q: Quality, dir: 'up' | 'down' | 'fallback', deviceDpr: number): Quality {
  const top = Math.max(DPR_MIN, Math.min(deviceDpr, DPR_MAX));
  if (dir === 'fallback') return { dpr: DPR_MIN, effects: false };
  if (dir === 'up') return q.dpr >= top ? q : { ...q, dpr: Math.min(top, q.dpr + DPR_STEP) };
  if (q.dpr > DPR_MIN) return { ...q, dpr: Math.max(DPR_MIN, q.dpr - DPR_STEP) };
  return q.effects ? { ...q, effects: false } : q;
}
