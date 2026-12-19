import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Ball, BevelGeo, Box, ConeRoof, Crates, Cyl, Flag, Lanterns, Many, phaseOf, type Xf } from '../parts';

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

const FOOTINGS: Xf[] = SIGNS.map(([sx, sz]) => ({ p: [sx * 0.875, 0.14, sz * 0.875] }));

/** Trailhead Lookout: a chunky wooden watchtower on stone footings, with a railed deck, a shingled hip roof, a ladder and a green flag. */
export function TrailheadLookout({ def }: { def: BuildingDef }) {
  return (
    <group>
      <Many items={FOOTINGS} color={C.baseStone} surface="stone">
        <BevelGeo args={[0.3, 0.28, 0.3]} r={0.05} />
      </Many>
      <Many items={LEGS} color={C.wood} surface="planks">
        <BevelGeo args={[0.2, DECK, 0.2]} r={0.04} />
      </Many>
      <Many items={BRACES} color={C.woodDark} surface="planks">
        <boxGeometry args={[0.09, Math.hypot(1.7, 2.2), 0.07]} />
      </Many>
      <Many items={GIRTH} color={C.woodDark} surface="planks">
        <BevelGeo args={[1.8, 0.12, 0.1]} r={0.03} />
      </Many>

      {/* Deck, railing and roof */}
      <Box size={[2, 0.18, 2]} position={[0, DECK, 0]} color={C.plank} surface="planks" bevel={0.05} />
      <Box size={[2.06, 0.12, 2.06]} position={[0, DECK - 0.13, 0]} color={C.woodDark} surface="planks" bevel={0.04} />
      <Many items={ROOF_POSTS} color={C.wood} surface="planks">
        <BevelGeo args={[0.13, 1.2, 0.13]} r={0.03} />
      </Many>
      <Many items={RAIL_POSTS} color={C.wood} surface="planks">
        <BevelGeo args={[0.09, 0.5, 0.09]} r={0.02} />
      </Many>
      <Many items={RAILS} color={C.woodDark} surface="planks">
        <boxGeometry args={[1, 0.09, 0.09]} />
      </Many>
      <ConeRoof r={1.46} h={1.15} seg={4} position={[0, DECK + 1.26, 0]} color={ROOF} />
      <Ball r={0.1} position={[0, DECK + 1.26 + 1.16, 0]} color={C.gold} surface="plain" />
      <Cyl rt={0.035} rb={0.035} h={0.62} seg={5} position={[0, DECK + 2.6, 0]} color={C.woodDark} surface="planks" />
      <Flag position={[0.03, DECK + 2.74, 0]} color={GREEN} w={0.58} h={0.32} phase={phaseOf(def.id)} surface="plain" />
      <Lanterns items={[{ p: [0.6, DECK + 1.0, 0.88] }]} />

      {/* Telescope on the deck */}
      <group position={[0.45, DECK + 0.09, -0.45]}>
        <Cyl rt={0.03} rb={0.05} h={0.5} seg={6} position={[0, 0.25, 0]} color={C.woodDark} surface="planks" />
        <Cyl rt={0.05} rb={0.08} h={0.55} seg={10} position={[0.1, 0.56, -0.1]} rotation={[-1.0, 0, -0.5]} color={C.gold} surface="plain" />
      </group>

      {/* Ladder */}
      <Many items={LADDER_RAILS} color={C.wood} surface="planks">
        <boxGeometry args={[0.07, Math.hypot(DECK + 0.1, 0.35), 0.07]} />
      </Many>
      <Many items={RUNGS} color={C.plank} surface="planks">
        <boxGeometry args={[0.44, 0.06, 0.06]} />
      </Many>

      {/* Trail signpost, and supplies stacked under the deck */}
      <group position={[-0.85, 0, 0.72]}>
        <Cyl rt={0.045} rb={0.055} h={1.0} seg={6} position={[0, 0.5, 0]} color={C.woodDark} surface="planks" />
        <Box size={[0.5, 0.14, 0.05]} position={[0.16, 0.82, 0]} rotation={[0, 0.3, 0]} color={C.plank} surface="planks" bevel={0.02} />
        <Box size={[0.45, 0.14, 0.05]} position={[-0.12, 0.6, 0.03]} rotation={[0, -0.5, 0]} color={GREEN} surface="plain" bevel={0.02} />
      </group>
      <Crates items={[{ p: [0.25, 0, -0.2], r: [0, 0.4, 0] }, { p: [0.27, 0.46, -0.2], r: [0, 0.1, 0], s: 0.7 }]} />
    </group>
  );
}
