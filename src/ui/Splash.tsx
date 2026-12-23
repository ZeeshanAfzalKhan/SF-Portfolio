import { useEffect, useRef, useState } from 'react';
import { data, firstName } from '../data';
import { prefersReducedMotion, store, useStore } from '../store';

/** How long the fade-out runs; matches .splash.is-leaving in styles.css. */
const FADE_MS = 450;

/**
 * The welcome screen over the far view of the island. Enter only sets
 * `started` (A16); the camera rig and the drop-in take it from there.
 */
export function Splash() {
  const started = useStore((s) => s.started);
  // Hidden from the start when the village is already running (?autostart=1).
  const [gone, setGone] = useState(started);
  const enter = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!started || gone) return;
    if (prefersReducedMotion()) {
      setGone(true);
      return;
    }
    const t = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(t);
  }, [started, gone]);

  useEffect(() => {
    if (!gone) enter.current?.focus();
  }, [gone]);

  // Under reduced motion, leave in the same render as the click, without a frame of fade.
  if (gone || (started && prefersReducedMotion())) return null;

  return (
    <div
      className={started ? 'splash is-leaving' : 'splash'}
      role="dialog"
      aria-labelledby="splash-title"
      aria-describedby="splash-role"
    >
      <div className="splash__card">
        <h1 id="splash-title" className="splash__title">
          {`${firstName}'s Dev Village`}
        </h1>
        <p id="splash-role" className="splash__role">
          {data.personal.roleFraming}
        </p>
        <button ref={enter} type="button" className="btn btn--go splash__enter" onClick={() => store.set({ started: true })}>
          Enter village
        </button>
        <button type="button" className="splash__quick" onClick={() => store.set({ quickView: true })}>
          Quick View
        </button>
      </div>
    </div>
  );
}
