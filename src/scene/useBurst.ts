import { useEffect, useRef, useState } from 'react';

/**
 * Runs a one-shot effect each time `trigger` changes to a new non-zero value
 * (the value it mounts with does not fire). Returns the running burst (0 when
 * idle) and `done(burst)` to clear it.
 *
 * Drive `trigger` with an incrementing counter: a value that toggles back to an
 * earlier number (1 → 0 → 1) inside one burst does not restart it.
 */
export function useBurst(trigger: number) {
  const [burst, setBurst] = useState(0);
  const last = useRef(trigger);
  useEffect(() => {
    if (trigger !== last.current && trigger !== 0) setBurst(trigger);
    last.current = trigger;
  }, [trigger]);
  // Only clears the burst that finished, never a newer one that started meanwhile.
  const done = (b: number) => setBurst((cur) => (cur === b ? 0 : cur));
  return [burst, done] as const;
}
