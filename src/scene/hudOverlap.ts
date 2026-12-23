/** The HUD's opaque blocks a building label can slide under. */
const HUD_BLOCKS = '.hud-card, .hud-res, .hud-dock, .hud-actions, .hud-hint:not(.is-hidden)';
/** How often labels are checked: often enough to follow a camera flight, cheap enough to ignore. */
const EVERY_MS = 200;
const CLASS = 'is-under-hud';

type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>;

/** Whether two screen rectangles share any area (a zero-size box, a hidden label, never does). */
export function overlaps(a: Box, b: Box): boolean {
  if (!a.width || !a.height || !b.width || !b.height) return false;
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

const labels = new Set<HTMLElement>();
let timer: ReturnType<typeof setInterval> | null = null;

function check() {
  const hud = Array.from(document.querySelectorAll(HUD_BLOCKS), (e) => e.getBoundingClientRect());
  for (const label of labels) {
    const r = label.getBoundingClientRect();
    label.classList.toggle(CLASS, hud.some((h) => overlaps(r, h)));
  }
}

/**
 * Fades a floating building label (styles.css `.is-under-hud`) while it sits
 * under a HUD control, so labels never peek out from behind the resource bars
 * or the dock. One shared timer reads every label's box a few times a second,
 * rather than each label measuring itself every frame. Returns a stop function.
 */
export function watchHudOverlap(label: HTMLElement): () => void {
  labels.add(label);
  timer ??= setInterval(check, EVERY_MS);
  return () => {
    labels.delete(label);
    label.classList.remove(CLASS);
    if (labels.size === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}
