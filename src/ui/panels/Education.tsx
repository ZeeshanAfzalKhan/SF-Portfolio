import { Brain, GraduationCap } from 'lucide-react';
import { data, formatRange } from '../../data';
import type { BuildingDef } from '../../village';
import { Chips } from '../Chips';
import { Section } from './parts';

/** Library: education cards and core CS concepts. */
export function EducationPanel(_: { def: BuildingDef }) {
  return (
    <>
      <ul className="pnl-cards">
        {data.education.map((e) => (
          <li key={e.institution} className="pnl-card pnl-edu">
            <span className="pnl-edu__icon" aria-hidden="true">
              <GraduationCap size={20} strokeWidth={2.5} />
            </span>
            <div>
              <h3 className="pnl-card__title">{e.degree}</h3>
              <p className="pnl-card__inst">{e.institution}</p>
              <p className="pnl-card__sub">
                {(e.startDate || e.endDate) && <span className="pnl-date">{formatRange(e.startDate, e.endDate)}</span>}
                {e.score && <span className="pnl-score">{e.score}</span>}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {data.skills.coreCsConcepts.length > 0 && (
        <Section title="Core CS concepts" icon={Brain}>
          <Chips items={data.skills.coreCsConcepts} label="Core CS concepts" />
        </Section>
      )}
    </>
  );
}
