import { Trophy } from 'lucide-react';
import { data } from '../../data';
import type { BuildingDef } from '../../village';

/** Trophy Monument: the achievements list (never the unfinished case-study areas). */
export function AchievementsPanel(_: { def: BuildingDef }) {
  return (
    <ul className="pnl-cards">
      {data.achievements.map((a) => (
        <li key={a} className="pnl-card pnl-trophy">
          <span className="pnl-trophy__icon" aria-hidden="true">
            <Trophy size={20} strokeWidth={2.5} />
          </span>
          <p className="pnl-text">{a}</p>
        </li>
      ))}
    </ul>
  );
}
