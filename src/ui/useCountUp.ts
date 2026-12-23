import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../store';

/**
 * Counts from 0 up to `target` over `ms` (ease-out) once `run` is true.
 * Under reduced motion it shows the target straight away.
 */
export function useCountUp(target: number, run: boolean, ms = 1500): number {
  const [value, setValue] = useState(() => (run && prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (!run) {
      setValue(0);
      return;
    }
    if (ms <= 0 || prefersReducedMotion()) {
      setValue(target);
      return;
    }
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / ms);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);

  return value;
}
