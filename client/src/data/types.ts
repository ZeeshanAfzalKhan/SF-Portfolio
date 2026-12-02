// Shared content types. All real values come from portfolio_data.json.

/** A value in the data file that is empty or begins with "TODO" counts as not-yet-provided. */
export const isTodo = (v?: string | null): boolean => !v || v.trim().toUpperCase().startsWith('TODO');

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface Project {
  name: string;
  kind: 'project' | 'case-study';
  description: string;
  stack: string[];
  github?: string;
  liveDemo?: string; // may be a TODO string
  problem?: string; // may be a TODO string
  outcome?: string; // may be a TODO string
  context?: string; // e.g. the role a case study maps to
  detail?: string; // supporting fact taken from the data file
  overview?: string; // longer write-up shown in the details panel
  features?: { title: string; description: string }[];
  comingSoon?: boolean; // no real example provided yet
  todo?: string;
}

export interface Role {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  bullets: string[];
  projects?: string[]; // client projects worked on in this role
}

export interface Education {
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string;
  score?: string;
}
