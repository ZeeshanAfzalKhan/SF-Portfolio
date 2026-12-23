/** The parts of R3F's root state that pausing touches. */
export interface LoopState {
  internal: { active: boolean };
  clock: { oldTime: number };
  invalidate: () => void;
}

/**
 * Pauses or resumes a Canvas's render loop, keeping `frameloop="always"`.
 * R3F renders only roots whose `internal.active` is set, and its loop stops
 * when none is. (Its own `setFrameloop` would reset the clock to 0, which
 * the squash and burst timings read.) On resume the clock's last tick moves
 * to `now`, so the paused time never shows up as one giant frame.
 */
export function setLoopPaused(state: LoopState, paused: boolean, now = performance.now()): void {
  if (state.internal.active === !paused) return;
  state.internal.active = !paused;
  if (paused) return;
  state.clock.oldTime = now;
  state.invalidate();
}
