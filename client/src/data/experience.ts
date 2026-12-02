import data from './portfolio_data.json';
import type { Education, Role } from './types';

export const experience: Role[] = data.experience;
export const education: Education[] = data.education;

/** "2026-01" -> "Jan 2026" */
export const formatMonth = (ym?: string): string => {
  if (!ym) return '';
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, (m || 1) - 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
};
