import { describe, expect, test, vi } from 'vitest';
import { setLoopPaused, type LoopState } from './pause';

const loop = (): LoopState => ({ internal: { active: true }, clock: { oldTime: 1000 }, invalidate: vi.fn() });

describe('pausing the render loop', () => {
  test('pausing stops the loop from rendering', () => {
    const s = loop();
    setLoopPaused(s, true, 5000);
    expect(s.internal.active).toBe(false);
    expect(s.invalidate).not.toHaveBeenCalled();
  });

  test('resuming restarts the loop, and the time spent paused never reaches the frame clock', () => {
    const s = loop();
    setLoopPaused(s, true, 2000);
    setLoopPaused(s, false, 9000);
    expect(s.internal.active).toBe(true);
    expect(s.clock.oldTime).toBe(9000); // the next frame's delta starts now, not 7 s ago
    expect(s.invalidate).toHaveBeenCalledTimes(1);
  });

  test('resuming a loop that never paused changes nothing', () => {
    const s = loop();
    setLoopPaused(s, false, 9000);
    expect(s.clock.oldTime).toBe(1000);
    expect(s.invalidate).not.toHaveBeenCalled();
  });
});
