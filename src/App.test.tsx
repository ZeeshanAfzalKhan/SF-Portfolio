import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { App } from './App';
import { store } from './store';
import { mockMedia } from './ui/testMedia';

const SECTIONS = ['About', 'Experience', 'Projects', 'Skills', 'Trailhead', 'Education', 'Achievements', 'Contact'];

beforeEach(() => {
  store.set({ selected: null, selectSeq: 0, hovered: null, started: false, startedAt: 0, quickView: false, noWebGL: false });
  mockMedia({ reduce: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('falls back to Quick View without WebGL', () => {
  render(<App />); // jsdom has no WebGL
  for (const h of SECTIONS) expect(screen.getByRole('heading', { name: h })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /enter village/i })).toBeNull();
});

test('the fallback is the whole page: no dialog, no close button, no canvas', () => {
  const { container } = render(<App />);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.queryByRole('button', { name: /close quick view/i })).toBeNull();
  expect(screen.getByRole('main')).toBeTruthy();
  expect(container.querySelector('canvas')).toBeNull();
});

test('?nowebgl=1 (store.noWebGL) forces the fallback even when WebGL works', () => {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as RenderingContext);
  store.set({ noWebGL: true });
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Projects' })).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
});
