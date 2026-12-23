import { afterEach, expect, test, vi } from 'vitest';
import { hasWebGL } from './webgl';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('false when WebGL2RenderingContext is undefined, without touching getContext (R5)', () => {
  const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
  expect(hasWebGL()).toBe(false);
  expect(spy).not.toHaveBeenCalled();
});

test('true when a webgl2 context can be created', () => {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ getExtension: () => null } as unknown as RenderingContext);
  expect(hasWebGL()).toBe(true);
  expect(spy).toHaveBeenCalledWith('webgl2');
});

test('false when getContext returns null or throws', () => {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  expect(hasWebGL()).toBe(false);
  spy.mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(hasWebGL()).toBe(false);
});

test('releases the probe context, so it does not count against the browser limit', () => {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  const loseContext = vi.fn();
  const getExtension = vi.fn((name: string) => (name === 'WEBGL_lose_context' ? { loseContext } : null));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ getExtension } as unknown as RenderingContext);
  expect(hasWebGL()).toBe(true);
  expect(loseContext).toHaveBeenCalledTimes(1);
});
