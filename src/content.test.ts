/// <reference types="vite/client" />
import { expect, test } from 'vitest';

// Both copies, if present: this folder's own (used on GitHub/Netlify) and the parent's
// (the single source of truth locally). A missing file simply drops out of the glob.
const copies = import.meta.glob<string>(['../portfolio_data.json', '../../portfolio_data.json'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

test('the committed content copy exists', () => {
  expect(copies['../portfolio_data.json']).toBeTruthy();
});

test('the committed copy matches the parent portfolio_data.json (when it exists)', () => {
  const parent = copies['../../portfolio_data.json'];
  if (parent === undefined) return; // on GitHub/Netlify there is no parent folder
  expect(JSON.parse(copies['../portfolio_data.json'])).toEqual(JSON.parse(parent));
});
