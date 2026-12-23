import { beforeEach, describe, expect, test } from 'vitest';
import { applyUrlParams } from './urlParams';
import { store } from './store';

const reset = () => store.set({ selected: null, hovered: null, started: false, startedAt: 0, quickView: false, noWebGL: false });

describe('applyUrlParams', () => {
  beforeEach(reset);

  test('autostart=1 skips the splash at clock time 0', () => {
    store.set({ startedAt: 5 });
    applyUrlParams('?autostart=1');
    expect(store.get().started).toBe(true);
    expect(store.get().startedAt).toBe(0);
  });

  test('select=<id> preselects a known building, counted as a selection', () => {
    store.set({ selectSeq: 0 });
    applyUrlParams('?autostart=1&select=forge');
    expect(store.get().selected).toBe('forge');
    expect(store.get().selectSeq).toBe(1);
  });

  test('unknown ids and other values are ignored', () => {
    applyUrlParams('?autostart=0&select=nope');
    expect(store.get().started).toBe(false);
    expect(store.get().selected).toBeNull();
  });

  test('no params leaves the store untouched', () => {
    applyUrlParams('');
    expect(store.get()).toMatchObject({ started: false, selected: null, quickView: false, noWebGL: false });
  });

  test('quickview=1 opens Quick View over the splash', () => {
    applyUrlParams('?quickview=1');
    expect(store.get().quickView).toBe(true);
    expect(store.get().started).toBe(false);
  });

  test('nowebgl=1 forces the plain-text fallback', () => {
    applyUrlParams('?nowebgl=1');
    expect(store.get().noWebGL).toBe(true);
  });

  test('other values of quickview and nowebgl are ignored', () => {
    applyUrlParams('?quickview=0&nowebgl=yes');
    expect(store.get()).toMatchObject({ quickView: false, noWebGL: false });
  });
});
