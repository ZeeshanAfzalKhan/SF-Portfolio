import { data, shortProjectName } from './data';

export type BuildingKind =
  | 'keep'
  | 'guild'
  | 'hut'
  | 'post'
  | 'spire'
  | 'lookout'
  | 'monument'
  | 'forge'
  | 'library';

export interface BuildingDef {
  id: string;
  kind: BuildingKind;
  name: string;
  /** Short line under the name: what you'll find inside. */
  tag: string;
  x: number;
  z: number;
  /** Y rotation; buildings face the plaza. */
  rotation: number;
  /** Rough radius on the ground, for paths, trees and the selection ring. */
  footprint: number;
  /** Where the floating label sits. */
  height: number;
  projectIndex?: number;
}

/** Half the side of the square grass slab (34×34), before the edge wobble. */
export const ISLAND_HALF = 17;
/** Radius of the island's rounded corners. */
export const CORNER_R = 3.5;
/** The square courtyard round the Keep: inner and outer half-sides, and the half-side villagers walk. */
export const PLAZA_HALF_IN = 3.8;
export const PLAZA_HALF_OUT = 5.2;
export const PLAZA_WALK_HALF = 4.5;

const deg = (d: number) => (d * Math.PI) / 180;

function place(
  def: Omit<BuildingDef, 'x' | 'z' | 'rotation'>,
  r: number,
  angleDeg: number,
): BuildingDef {
  const x = r * Math.sin(deg(angleDeg));
  const z = r * Math.cos(deg(angleDeg));
  return { ...def, x, z, rotation: Math.atan2(-x, -z) };
}

const skillCount = (...lists: string[][]) => lists.reduce((n, l) => n + l.length, 0);
const s = data.skills;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The camera looks in from 45° (the +x/+z corner), so the front of the island
// holds experience, projects and contact.
/**
 * Hut positions for n projects. Up to 4 sit on one ring (r 11.5, 52° to 102°).
 * More than 4 alternate between an inner and an outer ring so neighbours stay apart.
 */
export function layoutProjects(n: number): Array<{ x: number; z: number }> {
  return Array.from({ length: n }, (_, i) => {
    const angle = n === 1 ? 78 : 52 + (i * 50) / (n - 1);
    const r = n > 4 && i % 2 === 1 ? 14.2 : 11.5;
    return { x: r * Math.sin(deg(angle)), z: r * Math.cos(deg(angle)) };
  });
}

const projects = layoutProjects(data.projects.length).map((pos, i) => {
  const p = data.projects[i];
  return {
    id: `project-${i}`,
    kind: 'hut' as const,
    name: shortProjectName(p.name),
    tag: 'Project',
    ...pos,
    rotation: Math.atan2(-pos.x, -pos.z),
    footprint: 1.4,
    height: 3.3,
    projectIndex: i,
  };
});

export const buildings: BuildingDef[] = [
  { id: 'keep', kind: 'keep', name: 'The Keep', tag: 'About me', x: 0, z: 0, rotation: 0, footprint: 3.6, height: 9.4 },
  place({ id: 'guild', kind: 'guild', name: 'Guild Hall', tag: plural(data.experience.length, 'role'), footprint: 2.6, height: 4.6 }, 9.5, 10),
  ...projects,
  place({ id: 'post', kind: 'post', name: 'Messenger Post', tag: 'Contact', footprint: 1.6, height: 3.4 }, 10, 128),
  place({ id: 'spire', kind: 'spire', name: 'Salesforce Spire', tag: plural(skillCount(s.salesforce), 'skill'), footprint: 1.7, height: 9.6 }, 9.5, 165),
  place({ id: 'lookout', kind: 'lookout', name: 'Trailhead Lookout', tag: data.trailhead.rank, footprint: 1.5, height: 6.2 }, 11.5, 205),
  place({ id: 'monument', kind: 'monument', name: 'Trophy Monument', tag: plural(data.achievements.length, 'achievement'), footprint: 1.6, height: 4.9 }, 9.5, 245),
  place({ id: 'forge', kind: 'forge', name: 'Web Forge', tag: plural(skillCount(s.mernStack, s.programmingLanguages, s.databases, s.toolsAndPlatforms), 'skill'), footprint: 2.1, height: 4.4 }, 9.5, 285),
  place({ id: 'library', kind: 'library', name: 'Library', tag: 'Education', footprint: 1.8, height: 4.8 }, 10.5, 325),
];

export const buildingById = (id: string | null) => buildings.find((b) => b.id === id) ?? null;

/** Point on the path just in front of a building's door. */
export function doorPoint(b: BuildingDef): [number, number] {
  const len = Math.hypot(b.x, b.z) || 1;
  const d = len - b.footprint - 0.2;
  return [(b.x / len) * d, (b.z / len) * d];
}

/** Buildings villagers walk between (everything except the Keep, whose door is on the plaza). */
export const destinations = buildings.filter((b) => b.kind !== 'keep');
