import { data } from './data';

const p = data.personal;

/** Title and meta description from the data, so they never drift from it. */
export function applyPageMeta(doc: Document): void {
  doc.title = `${p.name} · Dev Village`;
  let meta = doc.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!meta) {
    meta = doc.createElement('meta');
    meta.name = 'description';
    doc.head.appendChild(meta);
  }
  meta.content = `${p.name}, ${p.roleFraming}. An explorable 3D village portfolio, with a plain-text Quick View.`;
}
