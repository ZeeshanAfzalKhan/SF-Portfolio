import { ExternalLink, Mountain } from 'lucide-react';
import { formatMonth } from '../../data/experience';
import { trailhead } from '../../data/profile';
import { Badge } from './Badge';
import { Card } from './Card';

// International grouping (112,775) reads naturally for recruiters anywhere.
const nf = new Intl.NumberFormat('en-US');

/** Trailhead rank, totals and superbadges, from the snapshot in portfolio_data.json. */
export function TrailheadCard() {
  const stats = [
    { label: 'rank', value: trailhead.rank },
    { label: 'badges', value: nf.format(trailhead.badges) },
    { label: 'points', value: nf.format(trailhead.points) },
    { label: 'trails', value: nf.format(trailhead.trails) },
    { label: 'superbadges', value: nf.format(trailhead.superbadgeCount) },
  ];

  return (
    <Card className="mt-6" delay={0.1}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold">
          <Mountain size={18} className="text-sf" /> Salesforce Trailhead
        </h3>
        <a
          href={trailhead.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 py-2 font-mono text-xs text-sf hover:underline"
        >
          view profile <ExternalLink size={14} />
        </a>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          // Rank spans the full row on phones so the other four tiles form a tidy 2x2.
          <div key={s.label} className={`rounded-lg border border-line/10 bg-bg/40 p-4 ${s.label === 'rank' ? 'col-span-2 sm:col-span-1' : ''}`}>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">{s.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-semibold ${s.label === 'rank' ? 'text-gradient' : ''}`}>{s.value}</dd>
          </div>
        ))}
      </dl>

      {trailhead.superbadges.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 font-mono text-xs text-muted">superbadges:</p>
          <ul className="flex flex-wrap gap-2">
            {trailhead.superbadges.map((b) => (
              <li key={b}>
                <Badge tone="sf">{b}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 font-mono text-[11px] text-muted">as of {formatMonth(trailhead.asOf)}</p>
    </Card>
  );
}
