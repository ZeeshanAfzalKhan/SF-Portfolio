import data from './portfolio_data.json';
import type { SkillGroup } from './types';

// Groups map directly to keys in portfolio_data.json. No proficiency levels are shown
// because the data file does not provide any.
const s = data.skills;

export const skillGroups: SkillGroup[] = [
  {
    id: 'salesforce',
    title: 'Salesforce Platform',
    description: 'Administration, declarative automation and programmatic development.',
    skills: s.salesforce,
  },
  {
    id: 'mern',
    title: 'Full-Stack (MERN)',
    description: 'React front ends and Node/Express APIs backed by MongoDB.',
    skills: s.mernStack,
  },
  {
    id: 'foundations',
    title: 'Languages, Data & Tools',
    description: 'The foundations and tooling behind both stacks.',
    // MongoDB already appears in the MERN group, so skip the duplicate.
    skills: [...s.programmingLanguages, ...s.databases.filter((d) => d !== 'MongoDB'), ...s.toolsAndPlatforms],
  },
];

export const coreConcepts: string[] = s.coreCsConcepts;

/** Integration capabilities, each with a one-line description. */
export const integrationSkills: { title: string; description: string }[] = s.integrationAndArchitecture;
