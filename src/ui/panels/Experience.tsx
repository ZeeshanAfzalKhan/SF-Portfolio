import { data, formatRange } from '../../data';
import type { BuildingDef } from '../../village';
import { Chips } from '../Chips';

/** Guild Hall: a timeline of roles, newest first, as in the data. */
export function ExperiencePanel(_: { def: BuildingDef }) {
  return (
    <ol className="pnl-timeline">
      {data.experience.map((e) => (
        <li key={`${e.role}-${e.startDate}`} className="pnl-card pnl-timeline__item">
          <h3 className="pnl-card__title">{e.role}</h3>
          <p className="pnl-card__sub">
            <span>{e.company}</span>
            <span className="pnl-date">{formatRange(e.startDate, e.endDate)}</span>
          </p>
          {e.bullets.length > 0 && (
            <ul className="pnl-bullets">
              {e.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          {e.projects && e.projects.length > 0 && (
            <div className="pnl-card__chips">
              <span className="pnl-card__label">Clients</span>
              <Chips items={e.projects} tone="sf" label={`Clients, ${e.role}`} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
