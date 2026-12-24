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

describe('R3F store shape', () => {
  // setLoopPaused writes R3F internals: if an upgrade renames them, this fails instead of the pause silently doing nothing.
  test('a real R3F root has the internal.active flag, a clock with oldTime and invalidate', async () => {
    const { createRoot, _roots } = await import('@react-three/fiber');
    const gl = {
      render: () => {},
      setPixelRatio: () => {},
      setSize: () => {},
      getPixelRatio: () => 1,
      domElement: document.createElement('canvas'),
      shadowMap: {},
      xr: { enabled: false, isPresenting: false, addEventListener: () => {}, removeEventListener: () => {}, setAnimationLoop: () => {} },
      info: { autoReset: true },
    };
    const root = createRoot(gl.domElement);
    root.configure({ gl: gl as never, frameloop: 'never', size: { width: 10, height: 10, top: 0, left: 0 } });
    const state = _roots.get(gl.domElement)?.store;
    expect(state).toBeDefined();
    const s = state!.getState() as { internal: { active: unknown }; clock: { oldTime: unknown }; invalidate: unknown };
    expect(typeof s.internal.active).toBe('boolean');
    expect(typeof s.clock.oldTime).toBe('number');
    expect(typeof s.invalidate).toBe('function');
    root.unmount();
  });
});
