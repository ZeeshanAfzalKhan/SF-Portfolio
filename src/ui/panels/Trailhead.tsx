import { ExternalLink, Medal, ScrollText } from 'lucide-react';
import { data, formatMonth } from '../../data';
import type { BuildingDef } from '../../village';
import { LinkPill, Section, Stat } from './parts';

const t = data.trailhead;
const count = (n: number) => n.toLocaleString('en-US');

/** "2026-12-02" -> "2 Dec 2026" */
function formatDay(iso: string): string {
  const [y, m, d] = iso.split('-');
  return d ? `${Number(d)} ${formatMonth(`${y}-${m}`)}` : formatMonth(iso);
}

/** Trailhead Lookout: rank and counts, superbadges, and certifications only when there are some. */
export function TrailheadPanel(_: { def: BuildingDef }) {
  return (
    <>
      <div className="pnl-stats">
        <Stat value={t.rank} label="Rank" tone="wood" />
        <Stat value={count(t.points)} label="Points" tone="gold" />
        <Stat value={count(t.badges)} label="Badges" tone="teal" />
        <Stat value={count(t.trails)} label="Trails" tone="blue" />
      </div>
      {t.superbadges.length > 0 && (
        <Section title={`Superbadges · ${t.superbadgeCount}`} icon={Medal}>
          <ul className="pnl-badges">
            {t.superbadges.map((b) => (
              <li key={b} className="pnl-badge">
                <Medal size={16} strokeWidth={2.5} aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {t.certifications.length > 0 && (
        <Section title="Certifications" icon={ScrollText}>
          <ul className="pnl-badges">
            {t.certifications.map((c) => (
              <li key={c} className="pnl-badge">
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <div className="pnl-foot">
        <p className="pnl-meta">As of {formatDay(t.asOf)}</p>
        <LinkPill href={t.profileUrl} icon={ExternalLink}>Trailhead profile</LinkPill>
      </div>
    </>
  );
}
