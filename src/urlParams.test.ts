import { beforeEach, describe, expect, test } from 'vitest';
import { applyUrlParams } from './urlParams';
import { store } from './store';

const reset = () => store.set({ selected: null, hovered: null, started: false, startedAt: 0, quickView: false });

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
    expect(store.get()).toMatchObject({ started: false, selected: null });
  });
});
