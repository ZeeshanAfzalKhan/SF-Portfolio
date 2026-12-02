import data from './portfolio_data.json';
import type { Project } from './types';

const projects: Project[] = data.projects.map((p) => ({ ...p, kind: 'project' as const }));

// The Automation case study maps to the trainee role (see achievementAreasForCaseStudies.mapsToExperience).
const quadrafort = data.experience.find((e) => e.role === 'Application Engineer Trainee');

// Case studies come from achievementAreasForCaseStudies. Areas with
// realExampleProvided: false become clearly marked "Coming soon" cards.
const caseStudies: Project[] = data.achievementAreasForCaseStudies.map((a) => {
  if (a.realExampleProvided) {
    return {
      name: a.area,
      kind: 'case-study' as const,
      description: a.note,
      context: a.mapsToExperience,
      // Stack limited to tools named in the Quadrafort experience entry.
      stack: ['Flows', 'Lightning Web Components (LWC)', 'Apex', 'SOQL'],
      problem: 'Legacy workflow rules and process builders were slow, hard to maintain and gave users a clunky interface.',
      outcome: 'Processes moved to modern Flows with custom LWCs, giving users a faster, more responsive interface that is easier to maintain.',
      detail: quadrafort?.bullets[1],
    };
  }
  return {
    name: a.area,
    kind: 'case-study' as const,
    description: a.note,
    stack: [],
    comingSoon: true,
  };
});

export const allWork: Project[] = [...projects, ...caseStudies];

/** URL-safe id from a project name: "Memoir – A Daily Journal" -> "memoir-a-daily-journal". */
export const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const findProject = (slug?: string) => allWork.find((p) => !p.comingSoon && slugify(p.name) === slug);
