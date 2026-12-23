import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollText, X } from 'lucide-react';
import { prefersReducedMotion, store, useStore } from '../store';
import { buildingById, type BuildingDef } from '../village';
import { DOCK_ICONS } from './Hud';
import { PANELS } from './panels';

/** Slide-out length; matches .panel.is-leaving in styles.css. */
export const SLIDE_MS = 220;

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');

const dockButton = (name: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('.hud-dock__btn')).find((b) => b.getAttribute('aria-label') === name) ?? null;

/**
 * The selected building's panel: a 420 px drawer on the right from 900 px wide,
 * a bottom sheet 55% of the height below that (camera.ts PANEL_W, DESKTOP_MIN_W,
 * SHEET_FRACTION; styles.css follows them). A labelled region, not a modal: it
 * never traps focus, so the village and the dock stay usable beside it.
 *
 * Opening (or switching buildings) moves focus to its heading. The close button
 * and Esc clear the selection; if focus was in the panel, it goes back to the
 * element that opened it, or else to that building's dock button.
 */
export function Panel() {
  const def = useStore((s) => (s.started ? buildingById(s.selected) : null));
  // The last building shown, kept for the 220 ms slide-out after closing.
  const [last, setLast] = useState<BuildingDef | null>(def);
  const shell = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (def) {
      setLast(def);
      return;
    }
    const t = setTimeout(() => setLast(null), SLIDE_MS);
    return () => clearTimeout(t);
  }, [def]);

  // On open and on every switch: remember who opened it, then focus the heading.
  const shownId = def?.id;
  useEffect(() => {
    if (!shownId) return;
    const active = document.activeElement as HTMLElement | null;
    const outside = active && active !== document.body && !shell.current?.contains(active);
    opener.current = outside ? active : null;
    heading.current?.focus({ preventScroll: true });
  }, [shownId]);

  const close = useCallback(() => {
    const open = buildingById(store.get().selected);
    if (!open) return;
    const active = document.activeElement;
    const focusWasHere = !active || active === document.body || shell.current?.contains(active);
    store.set({ selected: null });
    if (!focusWasHere) return;
    const back = opener.current?.isConnected ? opener.current : dockButton(open.name);
    back?.focus();
  }, []);

  useEffect(() => {
    if (!shownId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
      // Esc belongs to a field being typed in, or to Quick View while it is open.
      if (isTyping(e.target) || store.get().quickView) return;
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shownId, close]);

  const shown = def ?? (prefersReducedMotion() ? null : last);
  if (!shown) return null;
  const Body = PANELS[shown.kind];
  const Icon = DOCK_ICONS[shown.kind];
  return (
    <section
      ref={shell}
      className={def ? 'panel' : 'panel is-leaving'}
      aria-labelledby="panel-title"
      aria-hidden={def ? undefined : true}
    >
      <header className="panel__head">
        <span className="panel__icon" aria-hidden="true">
          <Icon size={26} strokeWidth={2.25} />
        </span>
        <div className="panel__titles">
          <h2 id="panel-title" ref={heading} tabIndex={-1} className="panel__title">
            {shown.name}
          </h2>
          <span className="panel__tag">{shown.tag}</span>
        </div>
        {/* The sheet covers the HUD's Quick View on phones, so the full text stays one click away here (CSS shows it below 900 px). */}
        <button type="button" className="panel__btn panel__quick" aria-label="Quick View" onClick={() => store.set({ quickView: true })}>
          <ScrollText size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <button type="button" className="panel__btn panel__close" aria-label={`Close ${shown.name}`} onClick={close}>
          <X size={22} strokeWidth={3} aria-hidden="true" />
        </button>
      </header>
      <div key={shown.id} className="panel__body">
        <Body def={shown} />
      </div>
    </section>
  );
}
