import { afterEach, describe, expect, test, vi } from 'vitest';
import { overlaps, watchHudOverlap } from './hudOverlap';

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
    expect(label.classList.contains('is-under-hud')).toBe(true);
    labelRect = rect(600, 300, 120, 28);
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-under-hud')).toBe(false);
    stop();
    labelRect = rect(1200, 30, 120, 28);
    vi.advanceTimersByTime(300);
    expect(label.classList.contains('is-under-hud')).toBe(false);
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
      expect(label.classList.contains('is-under-hud')).toBe(true);
      stop();
      hud.remove();
    }
  });
});
