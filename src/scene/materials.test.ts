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

describe('cheap parts', () => {
  test('bevelled boxes share one cached geometry per size', async () => {
    const { bevelBox } = await import('./parts');
    expect(bevelBox(1, 0.5, 0.3, 0.05)).toBe(bevelBox(1, 0.5, 0.3, 0.05));
    expect(bevelBox(1, 0.5, 0.3, 0.05)).not.toBe(bevelBox(1, 0.5, 0.3, 0.04));
  });

  test('a part too thin to show a bevel gets a plain box', async () => {
    const { bevelOf } = await import('./parts');
    expect(bevelOf([0.28, 0.2, 0.04], 0.01)).toBe(0);
    expect(bevelOf([0.9, 0.5, 0.08], 0.03)).toBe(0);
    expect(bevelOf([0.92, 0.12, 0.1], 0.03)).toBe(0.03);
    expect(bevelOf([1, 1, 1], undefined)).toBe(0);
  });

  test('small props cast no shadow; anything bigger still does', async () => {
    const { castsShadow } = await import('./parts');
    expect(castsShadow(0.2)).toBe(false);
    expect(castsShadow(0.2, 2)).toBe(true); // a small part scaled up
    expect(castsShadow(0.5)).toBe(true);
    expect(castsShadow(0.5, [0.4, 0.4, 0.4])).toBe(false);
  });
});
