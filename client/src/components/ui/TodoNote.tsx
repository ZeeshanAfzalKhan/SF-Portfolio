/** Visibly marks content that hasn't been provided yet in portfolio_data.json. */
export function TodoNote({ text }: { text: string }) {
  return (
    <p className="rounded-md border border-dashed border-amber-500/50 bg-amber-500/5 px-3 py-2 font-mono text-xs text-amber-700 dark:text-amber-300">
      {text.toUpperCase().startsWith('TODO') ? text : `TODO: ${text}`}
    </p>
  );
}
