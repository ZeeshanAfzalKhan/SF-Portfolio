import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';
import { store } from './store';
import { mockMedia } from './ui/testMedia';

// The real Scene needs WebGL; in jsdom it is a stand-in that can be told to fail,
// as a chunk that fails to load or a WebGL context that can't be created would.
const scene = vi.hoisted(() => ({ fail: false }));
vi.mock('./scene/Scene', () => ({
  Scene: () => {
    if (scene.fail) throw new Error('Scene failed');
    return <div data-testid="scene" />;
  },
}));

const SECTIONS = ['About', 'Experience', 'Projects', 'Skills', 'Trailhead', 'Education', 'Achievements', 'Contact'];

beforeEach(() => {
  store.set({ selected: null, selectSeq: 0, hovered: null, started: false, startedAt: 0, quickView: false, noWebGL: false });
  scene.fail = false;
  mockMedia({ reduce: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const stubWebGL = () => {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ getExtension: () => null } as unknown as RenderingContext);
};

describe('without WebGL', () => {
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

  test('the fallback page takes focus, so Space and PageDown scroll it', () => {
    const { container } = render(<App />);
    expect(document.activeElement).toBe(container.querySelector('.qv'));
  });

  test('?nowebgl=1 (store.noWebGL) forces the fallback even when WebGL works', () => {
    stubWebGL();
    store.set({ noWebGL: true });
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('with WebGL', () => {
  test('renders the skip button, the splash and the scene; quickView opens the overlay', async () => {
    stubWebGL();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Open Quick View' })).toBeTruthy();
    expect(await screen.findByRole('button', { name: /enter village/i })).toBeTruthy();
    expect(await screen.findByTestId('scene')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Projects' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Open Quick View' }));
    expect(screen.getByRole('dialog', { name: /quick view/i })).toBeTruthy();
    act(() => store.set({ quickView: false }));
    expect(screen.queryByRole('dialog', { name: /quick view/i })).toBeNull();
  });

  test('falls back to the Quick View page when the 3D layer fails (chunk load or WebGL error)', async () => {
    stubWebGL();
    scene.fail = true;
    // React reports the caught error on the console; keep the output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Projects' })).toBeTruthy();
    for (const h of SECTIONS) expect(screen.getByRole('heading', { name: h })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByTestId('scene')).toBeNull();
  });
});
