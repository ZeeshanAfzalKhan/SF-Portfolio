export type ChipTone = 'parchment' | 'sf' | 'teal' | 'gold';

/** A wrapped row of chunky skill/tech chips. Renders nothing for an empty list. */
export function Chips({ items, label, tone = 'parchment' }: { items: string[]; label?: string; tone?: ChipTone }) {
  if (items.length === 0) return null;
  return (
    <ul className={`chips chips--${tone}`} aria-label={label}>
      {items.map((item) => (
        <li key={item} className="chip">
          {item}
        </li>
      ))}
    </ul>
  );
}
