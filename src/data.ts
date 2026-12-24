// All content comes from portfolio_data.json (`@content`, see content.config.ts). Nothing here invents facts;
// this file only types and shapes that data for the village.
import raw from '@content';

export interface Feature { title: string; description: string }
export interface Project {
  name: string;
  github?: string;
  liveDemo?: string;
  stack: string[];
  description: string;
  problem?: string;
  outcome?: string;
  overview?: string;
  features?: Feature[];
}
export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  projects?: string[];
}
export interface Education {
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string;
  score?: string;
}
export interface PortfolioData {
  personal: {
    name: string;
    title: string;
    roleFraming: string;
    email: string;
    location: string;
    bio: string;
    links: Record<'github' | 'linkedin' | 'portfolioLive' | 'resumeFile' | 'devto' | 'trailhead', string>;
  };
  skills: {
    mernStack: string[];
    salesforce: string[];
    programmingLanguages: string[];
    databases: string[];
    toolsAndPlatforms: string[];
    coreCsConcepts: string[];
    integrationAndArchitecture: Feature[];
  };
  experience: Experience[];
  projects: Project[];
  education: Education[];
  achievements: string[];
  trailhead: {
    asOf: string;
    profileUrl: string;
    rank: string;
    points: number;
    badges: number;
    trails: number;
    superbadgeCount: number;
    superbadges: string[];
    certifications: string[];
  };
}

export const data = raw as unknown as PortfolioData;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-07" -> "Jul 2026"; empty -> "Present". */
export function formatMonth(value?: string): string {
  if (!value) return 'Present';
  const [y, m] = value.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

export function formatRange(start?: string, end?: string): string {
  return start ? `${formatMonth(start)} – ${formatMonth(end)}` : formatMonth(end);
}

/** "Memoir: A Daily Journal" (or "Memoir – A Daily Journal") -> "Memoir", for tab titles. */
export function shortProjectName(name: string): string {
  return name.split(/:\s|\s[–-]\s/)[0];
}

export const initials = data.personal.name
  .split(' ')
  .filter(Boolean)
  .map((w) => w[0])
  .filter((_, i, a) => i === 0 || i === a.length - 1)
  .join('');

export const firstName = data.personal.name.split(' ')[0];
