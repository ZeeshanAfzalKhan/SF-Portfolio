import { useSyncExternalStore } from 'react';

// A tiny module-level store, so the DOM UI and the 3D scene (a separate React
// renderer) read the same state without context bridging.
export interface State {
  selected: string | null;
  hovered: string | null;
  started: boolean;
  startedAt: number;
  quickView: boolean;
}

let state: State = {
  selected: null,
  hovered: null,
  started: false,
  startedAt: 0,
  quickView: false,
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

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
