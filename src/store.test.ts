import { beforeEach, expect, test } from 'vitest';
import { select, store } from './store';

beforeEach(() => store.set({ selected: null, selectSeq: 0 }));

test('select() sets the building and counts every selection, even of the same id', () => {
  select('forge');
  expect(store.get()).toMatchObject({ selected: 'forge', selectSeq: 1 });
  select('forge');
  expect(store.get()).toMatchObject({ selected: 'forge', selectSeq: 2 });
  select('keep');
  expect(store.get()).toMatchObject({ selected: 'keep', selectSeq: 3 });
});
