import data from './portfolio_data.json';

export const profile = data.personal;
export const achievements: string[] = data.achievements;

/** Snapshot of public Trailhead stats (see trailhead.asOf in the data file). */
export const trailhead = data.trailhead;
