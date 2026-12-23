import { expect, test } from 'vitest';
import { applyPageMeta } from './meta';
import { data } from './data';

test('sets the title and meta description from the data', () => {
  document.head.innerHTML = '<meta name="description" content="old">';
  applyPageMeta(document);
  expect(document.title).toBe(`${data.personal.name} · Dev Village`);
  expect(document.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(
    `${data.personal.name}, ${data.personal.roleFraming}. An explorable 3D village portfolio, with a plain-text Quick View.`,
  );
});

test('adds the description tag when the page has none', () => {
  document.head.innerHTML = '';
  applyPageMeta(document);
  expect(document.querySelector('meta[name="description"]')).not.toBeNull();
});
