import { Code, Database, Layers, Wrench } from 'lucide-react';
import { data } from '../../data';
import type { BuildingDef } from '../../village';
import { Chips, type ChipTone } from '../Chips';
import { Section } from './parts';

const s = data.skills;
const GROUPS: { title: string; items: string[]; icon: typeof Code; tone: ChipTone }[] = [
  { title: 'MERN stack', items: s.mernStack, icon: Layers, tone: 'teal' },
  { title: 'Languages', items: s.programmingLanguages, icon: Code, tone: 'gold' },
  { title: 'Databases', items: s.databases, icon: Database, tone: 'sf' },
  { title: 'Tools & platforms', items: s.toolsAndPlatforms, icon: Wrench, tone: 'parchment' },
];

/** Web Forge: web-development skills in chip groups. */
export function WebSkillsPanel(_: { def: BuildingDef }) {
  return (
    <>
      {GROUPS.filter((g) => g.items.length > 0).map((g) => (
        <Section key={g.title} title={g.title} icon={g.icon}>
          <Chips items={g.items} tone={g.tone} label={g.title} />
        </Section>
      ))}
    </>
  );
}
