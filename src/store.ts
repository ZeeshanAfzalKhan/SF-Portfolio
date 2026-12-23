import { useSyncExternalStore } from 'react';

// A tiny module-level store, so the DOM UI and the 3D scene (a separate React
// renderer) read the same state without context bridging.
export interface State {
  selected: string | null;
  /** Counts selections, so selecting the already-selected building again still flies the camera. */
  selectSeq: number;
  hovered: string | null;
  started: boolean;
  startedAt: number;
  quickView: boolean;
  /** Forces the plain-text fallback even where WebGL works (?nowebgl=1, for testing). */
  noWebGL: boolean;
}

let state: State = {
  selected: null,
  selectSeq: 0,
  hovered: null,
  started: false,
  startedAt: 0,
  quickView: false,
  noWebGL: false,
};

const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

/** Select a building (also when it is already selected). */
export function select(id: string): void {
  store.set({ selected: id, selectSeq: state.selectSeq + 1 });
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
