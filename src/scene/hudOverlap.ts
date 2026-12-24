import { store } from '../store';

/** The HUD's opaque blocks (and the open panel drawer) a building label can slide under. */
const HUD_BLOCKS = '.hud-card, .hud-res, .hud-dock, .hud-actions, .hud-hint:not(.is-hidden), .panel';
/** How often labels are checked: often enough to follow a camera flight, cheap enough to ignore. */
const EVERY_MS = 200;
const CLASS = 'is-faded';

type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>;

/** Whether two screen rectangles share any area (a zero-size box, a hidden label, never does). */
export function overlaps(a: Box, b: Box): boolean {
  if (!a.width || !a.height || !b.width || !b.height) return false;
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** One label on screen: its building id, its box and how far its building is from the camera. */
export interface LabelBox {
  id: string;
  box: Box;
  depth: number;
}

/**
 * Which labels to fade so that none of the rest overlap: the `keep` ones
 * (hovered, selected) stay whatever happens, then the others from the nearest
 * building out, each staying only if it overlaps no label already staying.
 */
export function declutter(labels: LabelBox[], keep: ReadonlySet<string>): Set<string> {
  const order = [...labels].sort((a, b) => Number(keep.has(b.id)) - Number(keep.has(a.id)) || a.depth - b.depth);
  const shown: LabelBox[] = [];
  const hidden = new Set<string>();
  for (const l of order) {
    if (keep.has(l.id) || !shown.some((s) => overlaps(s.box, l.box))) shown.push(l);
    else hidden.add(l.id);
  }
  return hidden;
}

/** What a label tells the watcher so it can take part in decluttering. */
export interface LabelInfo {
  id: string;
  /** Distance from the camera to the label's building, read at check time. */
  depth: () => number;
}

const labels = new Map<HTMLElement, LabelInfo | undefined>();
let timer: ReturnType<typeof setInterval> | null = null;

function check() {
  const s = store.get();
  // Nothing to see while Quick View covers the village (its render loop is paused too).
  if (s.quickView) return;
  const hud = Array.from(document.querySelectorAll(HUD_BLOCKS), (e) => e.getBoundingClientRect());
  const boxes = new Map<HTMLElement, DOMRect>();
  for (const label of labels.keys()) boxes.set(label, label.getBoundingClientRect());
  const underHud = new Set<HTMLElement>();
  for (const [label, r] of boxes) if (hud.some((h) => overlaps(r, h))) underHud.add(label);
  // A label already hidden under the HUD can't crowd anyone, so it sits out the declutter.
  const crowd: LabelBox[] = [];
  for (const [label, info] of labels)
    if (info && !underHud.has(label)) crowd.push({ id: info.id, box: boxes.get(label)!, depth: info.depth() });
  const keep = new Set([s.hovered, s.selected].filter((id): id is string => id !== null));
  const crowded = declutter(crowd, keep);
  for (const [label, info] of labels)
    label.classList.toggle(CLASS, underHud.has(label) || (info !== undefined && crowded.has(info.id)));
}

/**
 * Fades a floating building label (styles.css `.is-faded`) while it sits under
 * a HUD control or the panel drawer, or, given `info`, while it overlaps the
 * label of a nearer building (see declutter). One shared timer reads every
 * label's box a few times a second, rather than each label measuring itself
 * every frame. Returns a stop function.
 */
export function watchHudOverlap(label: HTMLElement, info?: LabelInfo): () => void {
  labels.set(label, info);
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
