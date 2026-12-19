import type { BuildingDef } from '../../village';
import { C, painted } from '../materials';
import { Arch, Banners, Barrels, BevelGeo, Box, ConeRoof, ConeRoofGeo, Crates, Cyl, Flag, Lanterns, Many, phaseOf, Windows, type Win, type Xf } from '../parts';
import { Smoke } from '../effects';

const PLINTH = 0.6;
const WALL = 2.05; // half-side of the curtain wall
const WALL_TOP = 3.0;
const TOWER_TOP = 4.45;
const CORE_TOP = 6.0;
const GATE_Z = 2.42; // front face of the gatehouse
const PALE = '#efe8da'; // corner stones

// Corner towers stand on the wall corners, half inside it.
const T = 1.8;
const CORNERS: Array<[number, number]> = [
  [T, T],
  [-T, T],
  [T, -T],
  [-T, -T],
];
const at = (y: number): Xf[] => CORNERS.map(([x, z]) => ({ p: [x, y, z] }));
const TOWERS = at((PLINTH + TOWER_TOP) / 2);
const FOOTINGS = at(PLINTH + 0.3);
const TOWER_CAPS = at(TOWER_TOP + 0.17);
const TOWER_ROOFS = at(TOWER_TOP + 0.34);
const FINIALS = at(TOWER_TOP + 0.34 + 1.95);

// Chunky merlons along each wall between the towers, and three on the gatehouse.
const MERLONS: Xf[] = [
  ...[0, 1, 2, 3].flatMap((side) => {
    const ry = (side * Math.PI) / 2;
    return (side === 0 ? [-0.62, 0.62] : [-0.7, 0, 0.7]).map((t): Xf => ({
      p: [Math.cos(ry) * t + Math.sin(ry) * (WALL - 0.12), WALL_TOP + 0.3, -Math.sin(ry) * t + Math.cos(ry) * (WALL - 0.12)],
      r: [0, ry, 0],
    }));
  }),
  ...[-0.66, 0, 0.66].map((x): Xf => ({ p: [x, WALL_TOP + 0.62, GATE_Z - 0.16] })),
];

// Pale corner stones up both front corners of the gatehouse, alternating long and short.
const QUOINS: Xf[] = [-1, 1].flatMap((sx) =>
  [0, 1, 2, 3, 4, 5].map((i): Xf => ({
    p: [sx * (0.95 - (i % 2 ? 0.05 : 0)), PLINTH + 0.22 + i * 0.44, GATE_Z - 0.06],
    s: i % 2 ? [0.32, 0.36, 0.2] : [0.44, 0.36, 0.2],
  })),
);

const STEPS: Xf[] = [
  { p: [0, 0.2, 2.9], s: [1.7, 0.4, 0.4] },
  { p: [0, 0.1, 3.22], s: [1.7, 0.2, 0.36] },
];
// Banners on the faces of the two front towers, where the camera sees them.
const BANNERS = [-T, T].map((x) => ({ p: [x, 3.95, T + 0.79] as [number, number, number], color: C.sfBlue, w: 0.5, h: 1.15 }));
const PENNANT_POLES: Xf[] = [-T, T].map((x) => ({ p: [x, TOWER_TOP + 2.35 + 0.3, T] }));
const GATE_BANDS: Xf[] = [0.4, 1.05].map((y) => ({ p: [0, PLINTH + y, GATE_Z + 0.11] }));

const WINDOWS: Win[] = [
  // Sides and back of the curtain wall (the front holds the gate and banners).
  ...[-0.75, 0.75].flatMap((t): Win[] => [
    { p: [WALL, 2.05, t], ry: Math.PI / 2, w: 0.34, h: 0.52 },
    { p: [-WALL, 2.05, t], ry: -Math.PI / 2, w: 0.34, h: 0.52 },
    { p: [t, 2.05, -WALL], ry: Math.PI, w: 0.34, h: 0.52 },
  ]),
  // One per corner tower, looking outward.
  ...CORNERS.map(([x, z]): Win => {
    const a = Math.atan2(x, z);
    return { p: [x + Math.sin(a) * 0.76, 3.55, z + Math.cos(a) * 0.76], ry: a, w: 0.24, h: 0.4 };
  }),
  // Round the central tower.
  ...[0, 1, 2, 3].map((i): Win => {
    const a = (i * Math.PI) / 2;
    return { p: [Math.sin(a) * 1.2, 4.75, Math.cos(a) * 1.2], ry: a, w: 0.32, h: 0.52 };
  }),
  // Above the gate.
  { p: [0, 3.05, GATE_Z], w: 0.3, h: 0.36 },
];

/** The Keep: a chunky stone castle on a wide plinth, four blue-roofed corner towers, a gatehouse and a tall red-roofed central tower. */
export function Keep({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  return (
    <group>
      {/* Plinth, steps and curtain wall */}
      <Box size={[5.5, PLINTH, 5.5]} position={[0, PLINTH / 2, 0]} color={C.baseStone} surface="stone" bevel={0.14} />
      <Many items={STEPS} color={C.baseStone} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.12} />
      </Many>
      <Box size={[WALL * 2, WALL_TOP - PLINTH, WALL * 2]} position={[0, (WALL_TOP + PLINTH) / 2, 0]} color={C.wallStone} surface="stone" bevel={0.08} />
      <Box size={[WALL * 2 + 0.2, 0.36, WALL * 2 + 0.2]} position={[0, PLINTH + 0.18, 0]} color={C.baseStone} surface="stone" bevel={0.08} />
      <Box size={[WALL * 2 + 0.24, 0.24, WALL * 2 + 0.24]} position={[0, WALL_TOP, 0]} color={C.baseStone} surface="stone" bevel={0.07} />
      <Many items={MERLONS} color={C.wallStone} surface="stone">
        <BevelGeo args={[0.5, 0.48, 0.38]} r={0.07} />
      </Many>

      {/* Corner towers */}
      <Many items={TOWERS} color={C.wallStone} surface="stone">
        <cylinderGeometry args={[0.74, 0.84, TOWER_TOP - PLINTH, 14]} />
      </Many>
      <Many items={FOOTINGS} color={C.baseStone} surface="stone">
        <cylinderGeometry args={[0.9, 0.98, 0.6, 14]} />
      </Many>
      <Many items={TOWER_CAPS} color={C.baseStone} surface="stone">
        <cylinderGeometry args={[0.98, 0.84, 0.36, 14]} />
      </Many>
      <Many items={TOWER_ROOFS} color={C.roofBlue} surface="shingles">
        <ConeRoofGeo r={1.08} h={1.95} seg={14} />
      </Many>
      <Many items={FINIALS} color={C.gold} surface="plain">
        <sphereGeometry args={[0.13, 10, 8]} />
      </Many>

      {/* Central tower, roof, pole and flag */}
      <Cyl rt={1.18} rb={1.32} h={CORE_TOP - WALL_TOP} seg={16} position={[0, (CORE_TOP + WALL_TOP) / 2, 0]} color={C.wallStone} surface="stone" />
      <Cyl rt={1.48} rb={1.3} h={0.42} seg={16} position={[0, CORE_TOP + 0.13, 0]} color={C.baseStone} surface="stone" />
      <ConeRoof r={1.72} h={2.35} seg={16} position={[0, CORE_TOP + 0.34, 0]} color={C.roofRed} />
      <Cyl rt={0.05} rb={0.05} h={0.95} seg={6} position={[0, CORE_TOP + 0.34 + 2.35 + 0.3, 0]} color={C.woodDark} surface="planks" />
      <Cyl rt={0.14} rb={0.2} h={0.2} seg={10} position={[0, CORE_TOP + 0.34 + 2.3, 0]} color={C.gold} surface="plain" />
      <Box size={[0.16, 0.16, 0.16]} position={[0, CORE_TOP + 0.34 + 2.35 + 0.82, 0]} rotation={[Math.PI / 4, 0, Math.PI / 4]} color={C.gold} surface="plain" />
      <Flag position={[0.05, CORE_TOP + 0.34 + 2.35 + 0.58, 0]} color={C.sfBlue} w={0.95} h={0.52} phase={phase} surface="plain" />

      {/* Pennants on the two front towers */}
      <Many items={PENNANT_POLES} color={C.woodDark} surface="planks" shadow={false}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 5]} />
      </Many>
      {[-T, T].map((x, i) => (
        <Flag key={x} position={[x + 0.03, TOWER_TOP + 2.35 + 0.48, T]} color={C.teal} w={0.48} h={0.25} speed={6} phase={phase + i * 1.7} surface="plain" />
      ))}

      {/* Gatehouse with corner stones, an arched door, iron bands and lanterns */}
      <Box size={[1.9, WALL_TOP + 0.45 - PLINTH, 0.7]} position={[0, (WALL_TOP + 0.45 + PLINTH) / 2, GATE_Z - 0.35]} color={C.wallStone} surface="stone" bevel={0.06} />
      <Box size={[2.04, 0.22, 0.84]} position={[0, WALL_TOP + 0.36, GATE_Z - 0.35]} color={C.baseStone} surface="stone" bevel={0.06} />
      <Many items={QUOINS} color={PALE} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>
      <Arch w={1.3} h={2.15} depth={0.12} position={[0, PLINTH, GATE_Z + 0.01]} color={C.baseStone} surface="stone" />
      <Arch w={0.96} h={1.88} depth={0.1} position={[0, PLINTH, GATE_Z + 0.05]} color={C.wood} surface="planks" />
      <Many items={GATE_BANDS} color={C.iron} surface="plain" shadow={false}>
        <boxGeometry args={[1.0, 0.08, 0.05]} />
      </Many>
      <Cyl rt={0.08} rb={0.08} h={0.04} seg={10} position={[0.25, PLINTH + 0.75, GATE_Z + 0.13]} rotation={[Math.PI / 2, 0, 0]} color={C.gold} surface="plain" shadow={false} />
      <mesh position={[0, PLINTH + 1.4, GATE_Z + 0.08]} castShadow receiveShadow material={painted('stone', PALE)}>
        <torusGeometry args={[0.64, 0.13, 8, 16, Math.PI]} />
      </mesh>
      <Lanterns items={[{ p: [-0.82, PLINTH + 1.5, GATE_Z + 0.12] }, { p: [0.82, PLINTH + 1.5, GATE_Z + 0.12] }]} />

      {/* Banners on the front towers */}
      <Banners items={BANNERS} />

      <Windows items={WINDOWS} frame={C.baseStone} frameSurface="stone" />

      {/* Supplies by the gate */}
      <Barrels items={[{ p: [-1.3, PLINTH, 2.45] }, { p: [-1.72, PLINTH, 2.5], s: 0.85 }]} />
      <Crates items={[{ p: [1.35, PLINTH, 2.45], r: [0, 0.3, 0] }, { p: [1.35, PLINTH + 0.46, 2.45], r: [0, -0.2, 0], s: 0.7 }]} />

      {/* Chimney against the back-right tower, with a little smoke */}
      <Box size={[0.42, 1.0, 0.42]} position={[1.15, WALL_TOP + 0.5, -1.15]} color={C.baseStone} surface="stone" bevel={0.05} />
      <Smoke position={[1.15, WALL_TOP + 1.05, -1.15]} size={0.26} rise={1.6} phase={phase} />
    </group>
  );
}
