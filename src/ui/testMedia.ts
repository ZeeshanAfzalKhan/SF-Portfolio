import { vi } from 'vitest';

/** jsdom has no matchMedia: stub it, answering true for the queries asked for. */
export function mockMedia({ reduce = false, coarse = false } = {}): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: (reduce && query.includes('prefers-reduced-motion')) || (coarse && query.includes('pointer: coarse')),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}
