import { describe, expect, test } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useBurst } from './useBurst';

// The trigger rule shared by Sparkles and DustRing.
describe('useBurst', () => {
  const mount = (initial: number) =>
    renderHook(({ trigger }) => useBurst(trigger), { initialProps: { trigger: initial } });

  test('the value it mounts with does not fire', () => {
    expect(mount(3).result.current[0]).toBe(0);
  });

  test('re-rendering with the same value does not fire', () => {
    const h = mount(3);
    h.rerender({ trigger: 3 });
    expect(h.result.current[0]).toBe(0);
  });

  test('a new non-zero value fires, and done() clears it', () => {
    const h = mount(0);
    h.rerender({ trigger: 1 });
    expect(h.result.current[0]).toBe(1);
    act(() => h.result.current[1](1));
    expect(h.result.current[0]).toBe(0);
  });

  test('changing to zero does not fire', () => {
    const h = mount(2);
    h.rerender({ trigger: 0 });
    expect(h.result.current[0]).toBe(0);
  });

  test('done() for an older burst leaves a newer one running', () => {
    const h = mount(0);
    h.rerender({ trigger: 1 });
    h.rerender({ trigger: 2 });
    act(() => h.result.current[1](1));
    expect(h.result.current[0]).toBe(2);
  });
});
