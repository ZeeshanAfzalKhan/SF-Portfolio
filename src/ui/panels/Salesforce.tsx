import { Cable, Cloud } from 'lucide-react';
import { data } from '../../data';
import type { BuildingDef } from '../../village';
import { Chips } from '../Chips';
import { Section } from './parts';

const s = data.skills;

/** Salesforce Spire: platform skills and integration work. */
export function SalesforcePanel(_: { def: BuildingDef }) {
  return (
    <>
      <Section title="Salesforce platform" icon={Cloud}>
        <Chips items={s.salesforce} tone="sf" label="Salesforce skills" />
      </Section>
      {s.integrationAndArchitecture.length > 0 && (
        <Section title="Integration & architecture" icon={Cable}>
          <ul className="pnl-cards">
            {s.integrationAndArchitecture.map((c) => (
              <li key={c.title} className="pnl-card">
                <h4 className="pnl-card__title">{c.title}</h4>
                <p className="pnl-text">{c.description}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
