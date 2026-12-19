import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Arch, BevelGeo, Box, Cyl, Many, SlabRoof, Windows, type Win, type Xf } from '../parts';

/** Roof colour per project, in data order. */
const HUT_ROOFS = [C.roofRed, C.roofBlue, '#8a5cc7', '#e9a93b', C.roofTeal];

const PLINTH = 0.24;
const HX = 0.8; // half-width of the walls
const HZ = 0.7; // half-depth of the walls
const EAVE = PLINTH + 1.02;

const POSTS: Xf[] = [
  [HX, HZ],
  [-HX, HZ],
  [HX, -HZ],
  [-HX, -HZ],
].map(([x, z]) => ({ p: [x, (PLINTH + EAVE) / 2 + 0.1, z] }));

const WINDOWS: Win[] = [
  { p: [0.38, 0.86, HZ], w: 0.34, h: 0.36 },
  { p: [HX, 0.84, 0], ry: Math.PI / 2, w: 0.36, h: 0.36 },
  { p: [-HX, 0.84, 0], ry: -Math.PI / 2, w: 0.36, h: 0.36 },
  { p: [0, 0.84, -HZ], ry: Math.PI, w: 0.36, h: 0.36 },
];

// Chimney stack and its paler cap.
const CHIMNEY: Xf[] = [
  { p: [-0.48, EAVE + 0.95, -0.32], s: [0.32, 0.7, 0.32] },
  { p: [-0.48, EAVE + 1.32, -0.32], s: [0.4, 0.1, 0.4] },
];
const CHIMNEY_TONES = [C.baseStone, C.wallStone];

const FLOWERS: Xf[] = [0.27, 0.38, 0.49].map((x, i) => ({ p: [x, 0.64, HZ + 0.15], s: i === 1 ? 0.075 : 0.065 }));

/** Project Hut: a chunky cottage on a stone footing whose roof colour marks which project it holds. */
export function ProjectHut({ def }: { def: BuildingDef }) {
  const roof = HUT_ROOFS[(def.projectIndex ?? 0) % HUT_ROOFS.length];
  return (
    <group>
      <Box size={[1.92, PLINTH, 1.72]} position={[0, PLINTH / 2, 0]} color={C.baseStone} surface="stone" bevel={0.07} />
      <Box size={[HX * 2, EAVE - PLINTH, HZ * 2]} position={[0, (PLINTH + EAVE) / 2, 0]} color={C.plaster} surface="plaster" />
      <Box size={[HX * 2 + 0.08, 0.3, HZ * 2 + 0.08]} position={[0, PLINTH + 0.15, 0]} color={C.wallStone} surface="stone" bevel={0.05} />
      <Many items={POSTS} color={C.woodDark} surface="planks">
        <BevelGeo args={[0.15, EAVE - PLINTH - 0.2, 0.15]} r={0.035} />
      </Many>
      <Box size={[HX * 2 + 0.12, 0.13, HZ * 2 + 0.12]} position={[0, EAVE - 0.03, 0]} color={C.woodDark} surface="planks" bevel={0.03} />
      <SlabRoof h={1.08} inner={HX * 2} innerD={HZ * 2} color={roof} wall={C.plaster} t={0.2} position={[0, EAVE, 0]} />
      <Many items={CHIMNEY} colors={CHIMNEY_TONES} color={C.white} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.1} />
      </Many>

      {/* Arched door, windows and a flower box */}
      <Arch w={0.46} h={0.89} depth={0.08} position={[-0.34, PLINTH, HZ + 0.03]} color={C.wood} surface="planks" />
      <Box size={[0.56, 0.08, 0.1]} position={[-0.34, PLINTH + 0.02, HZ + 0.05]} color={C.baseStone} surface="stone" />
      <Box size={[0.06, 0.06, 0.04]} position={[-0.2, PLINTH + 0.36, HZ + 0.09]} color={C.gold} surface="plain" shadow={false} />
      <Windows items={WINDOWS} />
      <Box size={[0.44, 0.12, 0.14]} position={[0.38, 0.58, HZ + 0.12]} color={C.wood} surface="planks" bevel={0.02} />
      <Many items={FLOWERS} color="#ff7aa8" surface="plain" shadow={false}>
        <icosahedronGeometry args={[1, 0]} />
      </Many>

      {/* Signpost, its board striped in the roof colour */}
      <group position={[0.5, 0, 0.98]} rotation={[0, -0.25, 0]}>
        <Cyl rt={0.045} rb={0.055} h={0.9} seg={6} position={[0, 0.45, 0]} color={C.woodDark} surface="planks" />
        <Box size={[0.5, 0.28, 0.06]} position={[0, 0.78, 0.04]} color={C.plank} surface="planks" bevel={0.02} />
        <Box size={[0.36, 0.07, 0.02]} position={[0, 0.78, 0.08]} color={roof} surface="plain" shadow={false} />
      </group>
    </group>
  );
}
