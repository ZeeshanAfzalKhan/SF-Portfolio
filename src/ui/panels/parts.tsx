import { createContext, useContext, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/**
 * The heading level of Section titles: h3 under the panel's h2, one deeper where
 * Quick View nests a panel body under its own h3 (Skills, each project).
 */
export const SectionLevel = createContext<3 | 4>(3);

/** A titled block inside a panel. Callers leave it out when it has no data. */
export function Section({ title, icon: Icon, children }: { title: string; icon?: LucideIcon; children: ReactNode }) {
  const H = useContext(SectionLevel) === 4 ? 'h4' : 'h3';
  return (
    <section className="pnl-section">
      <H className="pnl-section__title">
        {Icon && <Icon size={16} strokeWidth={2.75} aria-hidden="true" />}
        {title}
      </H>
      {children}
    </section>
  );
}

/** A chunky link pill that opens in a new tab. */
export function LinkPill({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <a className="pnl-link" href={href} target="_blank" rel="noopener noreferrer">
      <Icon size={16} strokeWidth={2.5} aria-hidden="true" />
      {children}
    </a>
  );
}

/** A big number (or word) with a small caption, for stat rows. */
export function Stat({ value, label, tone }: { value: string; label: string; tone: 'gold' | 'teal' | 'blue' | 'red' | 'wood' }) {
  return (
    <div className={`pnl-stat pnl-stat--${tone}`}>
      <span className="pnl-stat__value">{value}</span>
      <span className="pnl-stat__label">{label}</span>
    </div>
  );
}
