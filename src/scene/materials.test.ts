// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => vi.restoreAllMocks());

describe('painted style', () => {
  // Runs first, so these are the file's first imports of the scene modules.
  test('importing the scene parts never creates a canvas (textures are lazy)', async () => {
    const create = vi.spyOn(document, 'createElement');
    // Under vitest, drei's CommonJS dependencies load a second copy of three, which warns
    // about it; the browser build has one copy. Any other warning still fails the test.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await import('./textures');
    await import('./materials');
    await import('./parts');
    await import('./props');
    await import('./buildings');
    expect(create.mock.calls.filter(([tag]) => tag === 'canvas')).toHaveLength(0);
    expect(warn.mock.calls.filter(([msg]) => !String(msg).includes('Multiple instances of Three.js'))).toEqual([]);
    // Cold imports of three, drei and every model: slow when the whole suite runs in parallel.
  }, 30_000);

  test('painted() is cached by its arguments', async () => {
    const { C, painted } = await import('./materials');
    expect(painted('plain', C.wood)).toBe(painted('plain', C.wood));
    expect(painted('plain', C.wood)).not.toBe(painted('plain', C.wood, C.glow));
    expect(painted('plain', C.wood)).not.toBe(painted('plain', C.wood, undefined, true));
  });

  test('painted() is a matte standard material, with a little metal only on gold', async () => {
    const { C, painted } = await import('./materials');
    const wood = painted('plain', C.wood);
    expect(wood.type).toBe('MeshStandardMaterial');
    expect(wood.roughness).toBeCloseTo(0.82);
    expect(wood.metalness).toBe(0);
    expect(painted('plain', C.gold).metalness).toBeGreaterThan(0);
  });
});
