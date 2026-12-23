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
  const dialog = useRef<HTMLDivElement>(null);
  /** Whether focus was in the splash when Enter was pressed (captured before it unmounts). */
  const handOff = useRef(false);
  const enter = () => {
    handOff.current = dialog.current?.contains(document.activeElement) ?? false;
    store.set({ started: true });
  };

  // Focus the dialog itself, so screen readers land in it without a ring on Enter;
  // the first Tab then reaches Enter.
  useEffect(() => {
    dialog.current?.focus();
  }, []);

  useEffect(() => {
    if (!started || gone) return;
    // Focus vanishes with the splash: hand it to the HUD's first control.
    if (handOff.current) {
      handOff.current = false;
      document.querySelector<HTMLElement>('.hud-card')?.focus();
    }
    if (prefersReducedMotion()) {
      setGone(true);
      return;
    }
    const t = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(t);
  }, [started, gone]);

  // Under reduced motion, leave in the same render as the click, without a frame of fade.
  if (gone || (started && prefersReducedMotion())) return null;

  return (
    <div
      ref={dialog}
      tabIndex={-1}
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
        <button type="button" className="btn btn--go splash__enter" onClick={enter}>
          Enter village
        </button>
        <button type="button" className="splash__quick" onClick={() => store.set({ quickView: true })}>
          Quick View
        </button>
      </div>
    </div>
  );
}
