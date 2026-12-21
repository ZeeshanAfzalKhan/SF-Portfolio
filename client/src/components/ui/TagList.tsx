/** Plain list of short labels (skills, stack). Separate list items so they never run together when copied. */
export function TagList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {items.map((t) => (
        <li key={t} className="rounded-control bg-surface px-3 py-1 text-sm">
          {t}
        </li>
      ))}
    </ul>
  );
}
