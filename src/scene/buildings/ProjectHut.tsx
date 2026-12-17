import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Box, Cyl, Many, SlabRoof, Windows, type Win, type Xf } from '../parts';

/** Roof colour per project, in data order. */
const HUT_ROOFS = [C.roofRed, C.roofBlue, '#8a5cc7', '#e9a93b', C.roofTeal];

const POSTS: Xf[] = [
  [0.9, 0.8],
  [-0.9, 0.8],
  [0.9, -0.8],
  [-0.9, -0.8],
].map(([x, z]) => ({ p: [x, 0.8, z] }));

const WINDOWS: Win[] = [
  { p: [0.4, 0.95, 0.8], w: 0.34, h: 0.34 },
  { p: [0, 1.72, 0.8], w: 0.22, h: 0.22 },
  { p: [0.9, 0.9, 0], ry: Math.PI / 2, w: 0.38, h: 0.36 },
  { p: [-0.9, 0.9, 0], ry: -Math.PI / 2, w: 0.38, h: 0.36 },
  { p: [0, 0.9, -0.8], ry: Math.PI, w: 0.38, h: 0.36 },
];

const FLOWERS: Xf[] = [0.28, 0.4, 0.52].map((x, i) => ({ p: [x, 0.76, 0.9], s: i === 1 ? 0.07 : 0.06 }));

/** Project Hut: a plaster cottage whose roof colour marks which project it holds. */
export function ProjectHut({ def }: { def: BuildingDef }) {
  const roof = HUT_ROOFS[(def.projectIndex ?? 0) % HUT_ROOFS.length];
  return (
    <group>
      <Box size={[2, 0.2, 1.8]} position={[0, 0.1, 0]} color={C.stoneDark} />
      <Box size={[1.8, 1.2, 1.6]} position={[0, 0.8, 0]} color={C.plaster} />
      <Many items={POSTS} color={C.woodDark}>
        <boxGeometry args={[0.12, 1.2, 0.12]} />
      </Many>
      <SlabRoof w={2.1} h={0.95} d={1.86} inner={1.8} innerD={1.6} color={roof} wall={C.plaster} position={[0, 1.4, 0]} />
      <Box size={[0.3, 0.6, 0.3]} position={[-0.5, 2.1, -0.4]} color={C.stoneDark} />

      {/* Door, windows and a flower box */}
      <Box size={[0.46, 0.8, 0.07]} position={[-0.35, 0.6, 0.82]} color={C.woodDark} />
      <Box size={[0.06, 0.06, 0.04]} position={[-0.2, 0.6, 0.87]} color={C.gold} shadow={false} />
      <Windows items={WINDOWS} />
      <Box size={[0.42, 0.1, 0.12]} position={[0.4, 0.7, 0.88]} color={C.wood} />
      <Many items={FLOWERS} color="#ff7aa8" shadow={false}>
        <icosahedronGeometry args={[1, 0]} />
      </Many>

      {/* Signpost, its board striped in the roof colour */}
      <group position={[0.62, 0, 1.15]} rotation={[0, -0.25, 0]}>
        <Cyl rt={0.04} rb={0.05} h={0.9} seg={6} position={[0, 0.45, 0]} color={C.woodDark} />
        <Box size={[0.48, 0.26, 0.05]} position={[0, 0.78, 0.04]} color={C.plank} />
        <Box size={[0.36, 0.06, 0.02]} position={[0, 0.78, 0.075]} color={roof} shadow={false} />
      </group>
    </group>
  );
}
