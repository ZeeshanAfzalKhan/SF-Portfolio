import type { JSX } from 'react';
import type { BuildingDef, BuildingKind } from '../../village';
import { AboutPanel } from './About';
import { AchievementsPanel } from './Achievements';
import { ContactPanel } from './Contact';
import { EducationPanel } from './Education';
import { ExperiencePanel } from './Experience';
import { ProjectPanel } from './Project';
import { SalesforcePanel } from './Salesforce';
import { TrailheadPanel } from './Trailhead';
import { WebSkillsPanel } from './WebSkills';

/** The panel body for each building kind. */
export const PANELS: Record<BuildingKind, (p: { def: BuildingDef }) => JSX.Element> = {
  keep: AboutPanel,
  guild: ExperiencePanel,
  workshop: ProjectPanel,
  post: ContactPanel,
  spire: SalesforcePanel,
  lookout: TrailheadPanel,
  monument: AchievementsPanel,
  forge: WebSkillsPanel,
  library: EducationPanel,
};
