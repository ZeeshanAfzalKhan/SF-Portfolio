// Shared content types. All real values come from portfolio_data.json.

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
  liveDemo?: string;
  problem?: string;
  outcome?: string;
  context?: string; // e.g. the role a case study maps to
  detail?: string; // supporting fact taken from the data file
  overview?: string; // longer write-up shown in the details panel
  features?: { title: string; description: string }[];
  comingSoon?: boolean; // case study with no real example yet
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
