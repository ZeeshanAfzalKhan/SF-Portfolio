import { afterEach, describe, expect, test, vi } from 'vitest';
import { store } from '../store';
import { declutter, overlaps, watchHudOverlap } from './hudOverlap';

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, right: left + width, bottom: top + height, width, height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

function el(className: string, r: DOMRect) {
  const e = document.createElement('div');
  e.className = className;
  e.getBoundingClientRect = vi.fn(() => r);
  document.body.appendChild(e);
  return e;
}

afterEach(() => {
  vi.useRealTimers();
  store.set({ selected: null, hovered: null, quickView: false });
  document.body.innerHTML = '';
});

describe('labels under the HUD', () => {
  test('overlaps: rectangles that share area overlap; touching or apart ones do not', () => {
    expect(overlaps(rect(0, 0, 10, 10), rect(5, 5, 10, 10))).toBe(true);
    expect(overlaps(rect(0, 0, 10, 10), rect(10, 0, 10, 10))).toBe(false);
    expect(overlaps(rect(0, 0, 10, 10), rect(30, 30, 5, 5))).toBe(false);
    expect(overlaps(rect(0, 0, 0, 0), rect(-5, -5, 10, 10))).toBe(false); // a hidden label has no box
  });

  test('a label that slides under a HUD control fades out, and comes back once clear', () => {
    vi.useFakeTimers();
    el('hud-res', rect(1240, 16, 180, 36));
    let labelRect = rect(1200, 30, 120, 28);
    const label = el('building-label', labelRect);
    label.getBoundingClientRect = vi.fn(() => labelRect);
    const stop = watchHudOverlap(label);
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-faded')).toBe(true);
    labelRect = rect(600, 300, 120, 28);
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-faded')).toBe(false);
    stop();
    labelRect = rect(1200, 30, 120, 28);
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-faded')).toBe(false);
  });

  test('every HUD block counts: card, resources, dock, actions', () => {
    vi.useFakeTimers();
    for (const [c, r] of [
      ['hud-card', rect(16, 16, 250, 60)],
      ['hud-dock', rect(430, 800, 580, 90)],
      ['hud-actions', rect(16, 836, 280, 48)],
    ] as const) {
      const hud = el(c, r);
      const label = el('building-label', rect(r.left + 10, r.top + 10, 50, 20));
      const stop = watchHudOverlap(label);
      vi.advanceTimersByTime(300);
      expect(label.classList.contains('is-faded')).toBe(true);
      stop();
      hud.remove();
    }
  });
});

describe('labels crowding each other', () => {
  const at = (id: string, left: number, depth: number) => ({ id, box: rect(left, 100, 120, 28), depth });

  test('of two overlapping labels, the one for the farther building fades', () => {
    expect(declutter([at('spire', 100, 40), at('lookout', 150, 30)], new Set())).toEqual(new Set(['spire']));
  });

  test('labels that do not overlap all stay', () => {
    expect(declutter([at('a', 0, 40), at('b', 200, 30), at('c', 400, 50)], new Set())).toEqual(new Set());
  });

  test('the hovered or selected building keeps its label, even when it is the farther one', () => {
    expect(declutter([at('spire', 100, 40), at('lookout', 150, 30)], new Set(['spire']))).toEqual(new Set(['lookout']));
  });

  test('a faded label does not push out a third one it overlaps', () => {
    // b fades under a; c only overlaps b, so it stays.
    expect(declutter([at('a', 0, 10), at('b', 100, 20), at('c', 200, 30)], new Set())).toEqual(new Set(['b']));
  });

  test('the watcher fades the farther of two crowded labels, and spares the selected one', () => {
    vi.useFakeTimers();
    const near = el('building-label', rect(100, 100, 120, 28));
    const far = el('building-label', rect(150, 100, 120, 28));
    const stops = [watchHudOverlap(near, { id: 'lookout', depth: () => 30 }), watchHudOverlap(far, { id: 'spire', depth: () => 40 })];
    vi.advanceTimersByTime(300);
    expect(far.classList.contains('is-faded')).toBe(true);
    expect(near.classList.contains('is-faded')).toBe(false);
    store.set({ selected: 'spire' });
    vi.advanceTimersByTime(300);
    expect(far.classList.contains('is-faded')).toBe(false);
    expect(near.classList.contains('is-faded')).toBe(true);
    stops.forEach((s) => s());
  });

  test('a label already hidden under the HUD does not push out a nearby label', () => {
    vi.useFakeTimers();
    el('hud-res', rect(90, 90, 58, 40)); // covers the near label only (ends at x 148; the far one starts at 150)
    const near = el('building-label', rect(100, 100, 60, 28));
    const far = el('building-label', rect(150, 100, 120, 28));
    const stops = [watchHudOverlap(near, { id: 'lookout', depth: () => 30 }), watchHudOverlap(far, { id: 'spire', depth: () => 40 })];
    vi.advanceTimersByTime(300);
    expect(near.classList.contains('is-faded')).toBe(true);
    expect(far.classList.contains('is-faded')).toBe(false);
    stops.forEach((s) => s());
  });
  test('the open panel drawer counts as HUD, and nothing is measured while Quick View covers the village', () => {
    vi.useFakeTimers();
    el('panel', rect(1036, 16, 390, 870));
    const label = el('building-label', rect(1000, 600, 90, 28));
    const stop = watchHudOverlap(label);
    store.set({ quickView: true });
    vi.advanceTimersByTime(300);
    expect(label.getBoundingClientRect).not.toHaveBeenCalled();
    store.set({ quickView: false });
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-faded')).toBe(true);
    stop();
  });
});
