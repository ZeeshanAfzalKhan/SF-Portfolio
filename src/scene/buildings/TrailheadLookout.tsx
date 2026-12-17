import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Box, Cone, Cyl, Flag, Many, phaseOf, type Xf } from '../parts';

const DECK = 3.1;
const GREEN = '#2e844a';
const ROOF = '#d4662f';
const SIGNS = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx, sz] as const));

// Legs lean in slightly: 0.95 apart at the ground, 0.8 at the deck.
const LEAN = Math.atan(0.15 / DECK);
const LEGS: Xf[] = SIGNS.map(([sx, sz]) => ({ p: [sx * 0.875, DECK / 2, sz * 0.875], r: [-sz * LEAN, 0, sx * LEAN] }));

// An X brace on each side, plus a girth beam.
const BRACE_TILT = Math.atan(1.7 / 2.2);
const BRACES: Xf[] = [0, 1, 2, 3].flatMap((side) => {
  const ry = (side * Math.PI) / 2;
  const p: [number, number, number] = [Math.sin(ry) * 0.88, 1.5, Math.cos(ry) * 0.88];
  return [
    { p, r: [0, ry, BRACE_TILT] as [number, number, number] },
    { p, r: [0, ry, -BRACE_TILT] as [number, number, number] },
  ];
});
const GIRTH: Xf[] = [0, 1, 2, 3].map((side) => {
  const ry = (side * Math.PI) / 2;
  return { p: [Math.sin(ry) * 0.9, 0.45, Math.cos(ry) * 0.9], r: [0, ry, 0] };
});

const ROOF_POSTS: Xf[] = SIGNS.map(([sx, sz]) => ({ p: [sx * 0.88, DECK + 0.08 + 0.6, sz * 0.88] }));
const RAIL_POSTS: Xf[] = [
  { p: [0.88, DECK + 0.33, 0] },
  { p: [-0.88, DECK + 0.33, 0] },
  { p: [0, DECK + 0.33, -0.88] },
  { p: [0.3, DECK + 0.33, 0.88] },
  { p: [-0.3, DECK + 0.33, 0.88] },
];
const RAILS: Xf[] = [
  { p: [0.88, DECK + 0.56, 0], r: [0, Math.PI / 2, 0], s: [1.76, 1, 1] },
  { p: [-0.88, DECK + 0.56, 0], r: [0, Math.PI / 2, 0], s: [1.76, 1, 1] },
  { p: [0, DECK + 0.56, -0.88], s: [1.76, 1, 1] },
  { p: [0.59, DECK + 0.56, 0.88], s: [0.58, 1, 1] },
  { p: [-0.59, DECK + 0.56, 0.88], s: [0.58, 1, 1] },
];

// Ladder on the front, from the ground at z 1.35 up to the deck edge at z 1.0.
const LADDER_TILT = Math.atan(0.35 / DECK);
const ladderZ = (y: number) => 1.35 - (y / DECK) * 0.35;
const RUNGS: Xf[] = Array.from({ length: 8 }, (_, i) => {
  const y = 0.3 + i * 0.37;
  return { p: [0, y, ladderZ(y)] };
});
const LADDER_RAILS: Xf[] = [-0.22, 0.22].map((x) => ({ p: [x, DECK / 2 + 0.05, ladderZ(DECK / 2)], r: [-LADDER_TILT, 0, 0] }));

/** Trailhead Lookout: a wooden watchtower on four legs with a railed deck, a ladder and a green flag. */
export function TrailheadLookout({ def }: { def: BuildingDef }) {
  return (
    <group>
      <Many items={LEGS} color={C.wood}>
        <boxGeometry args={[0.17, DECK, 0.17]} />
      </Many>
      <Many items={BRACES} color={C.woodDark}>
        <boxGeometry args={[0.08, Math.hypot(1.7, 2.2), 0.06]} />
      </Many>
      <Many items={GIRTH} color={C.woodDark}>
        <boxGeometry args={[1.8, 0.1, 0.08]} />
      </Many>

      {/* Deck, railing and roof */}
      <Box size={[2, 0.16, 2]} position={[0, DECK, 0]} color={C.plank} />
      <Box size={[2.1, 0.1, 2.1]} position={[0, DECK - 0.12, 0]} color={C.woodDark} />
      <Many items={ROOF_POSTS} color={C.wood}>
        <boxGeometry args={[0.1, 1.2, 0.1]} />
      </Many>
      <Many items={RAIL_POSTS} color={C.wood}>
        <boxGeometry args={[0.07, 0.5, 0.07]} />
      </Many>
      <Many items={RAILS} color={C.woodDark}>
        <boxGeometry args={[1, 0.07, 0.07]} />
      </Many>
      <Cone r={1.46} h={1.0} seg={4} position={[0, DECK + 1.28 + 0.5, 0]} rotation={[0, Math.PI / 4, 0]} color={ROOF} />
      <Cyl rt={0.035} rb={0.035} h={0.75} seg={5} position={[0, DECK + 2.55, 0]} color={C.woodDark} />
      <Flag position={[0.03, DECK + 2.72, 0]} color={GREEN} w={0.58} h={0.32} phase={phaseOf(def.id)} />

      {/* Telescope on the deck */}
      <group position={[0.45, DECK + 0.08, -0.45]}>
        <Cyl rt={0.03} rb={0.05} h={0.5} seg={5} position={[0, 0.25, 0]} color={C.woodDark} />
        <Cyl rt={0.05} rb={0.08} h={0.55} seg={8} position={[0.1, 0.56, -0.1]} rotation={[-1.0, 0, -0.5]} color={C.gold} />
      </group>

      {/* Ladder */}
      <Many items={LADDER_RAILS} color={C.wood}>
        <boxGeometry args={[0.06, Math.hypot(DECK + 0.1, 0.35), 0.06]} />
      </Many>
      <Many items={RUNGS} color={C.plank}>
        <boxGeometry args={[0.44, 0.05, 0.05]} />
      </Many>

      {/* Trail signpost */}
      <group position={[-0.85, 0, 0.72]}>
        <Cyl rt={0.04} rb={0.05} h={1.0} seg={6} position={[0, 0.5, 0]} color={C.woodDark} />
        <Box size={[0.5, 0.13, 0.04]} position={[0.16, 0.82, 0]} rotation={[0, 0.3, 0]} color={C.plank} />
        <Box size={[0.45, 0.13, 0.04]} position={[-0.12, 0.6, 0.03]} rotation={[0, -0.5, 0]} color={GREEN} />
      </group>
    </group>
  );
}
