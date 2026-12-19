import { beforeAll, expect, test, vi } from 'vitest';
import type { pennantSlots as PennantSlots } from './ProjectWorkshop';

let pennantSlots: typeof PennantSlots;

beforeAll(async () => {
  // Under vitest, drei's CommonJS dependencies load a second copy of three, which warns
  // about it (the browser build has one copy); any other warning still fails.
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  ({ pennantSlots } = await import('./ProjectWorkshop'));
  expect(warn.mock.calls.filter(([msg]) => !String(msg).includes('Multiple instances of Three.js'))).toEqual([]);
  warn.mockRestore();
});

// Each pennant streams from its pole (x) towards -x, and the first project
// flies at the +x end (the left of the home view), so they read in data order.
test.each([1, 2, 3, 4, 5, 6])('%i project pennants fit the ridge without touching', (n) => {
  const slots = pennantSlots(n);
  expect(slots).toHaveLength(n);
  for (const { x, w } of slots) {
    expect(w).toBeGreaterThanOrEqual(0.3);
    expect(x).toBeLessThanOrEqual(1.55);
    expect(x - w).toBeGreaterThanOrEqual(-1.55);
  }
  for (let i = 1; i < n; i++) expect(slots[i - 1].x - slots[i - 1].w - slots[i].x).toBeGreaterThan(0.1);
  // Centred on the hall.
  expect(slots[0].x + slots[n - 1].x - slots[n - 1].w).toBeCloseTo(0);
});
