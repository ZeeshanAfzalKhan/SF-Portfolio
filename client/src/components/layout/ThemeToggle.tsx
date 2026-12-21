import { useTheme } from '../../hooks/useTheme';

/** Plain text button. Dark is the default; the owner asked for a light mode toggle. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      className="rounded-control px-3 py-2 text-sm text-muted hover:text-text"
    >
      {next === 'light' ? 'Light' : 'Dark'}
    </button>
  );
}
