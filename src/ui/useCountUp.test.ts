import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCountUp } from './useCountUp';
import { mockMedia } from './testMedia';

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test('stays at 0 until it runs', () => {
    mockMedia();
    const h = renderHook(() => useCountUp(500, false, 1000));
    act(() => vi.advanceTimersByTime(2000));
    expect(h.result.current).toBe(0);
  });

  test('climbs from 0 to the target over the duration, never past it', () => {
    mockMedia();
    const h = renderHook(() => useCountUp(1000, true, 1000));
    expect(h.result.current).toBe(0);
    act(() => vi.advanceTimersByTime(400));
    const mid = h.result.current;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1000);
    act(() => vi.advanceTimersByTime(1000));
    expect(h.result.current).toBe(1000);
  });

  test('starts counting when run turns true', () => {
    mockMedia();
    const h = renderHook(({ run }) => useCountUp(80, run, 500), { initialProps: { run: false } });
    h.rerender({ run: true });
    act(() => vi.advanceTimersByTime(1000));
    expect(h.result.current).toBe(80);
  });

  test('jumps straight to the target under reduced motion', () => {
    mockMedia({ reduce: true });
    const h = renderHook(() => useCountUp(112775, true, 1500));
    expect(h.result.current).toBe(112775);
  });
});
