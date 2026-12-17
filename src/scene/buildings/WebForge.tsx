import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Box, Cone, Cyl, Many, phaseOf, SlabRoof, Windows, type Win, type Xf } from '../parts';
import { Embers, Smoke } from '../effects';

const WX = -0.25; // workshop centre (x); the chimney stands against its +x end
const WALL_Y = 0.25 + 0.75;
const FRONT = 0.85;
const CHIMNEY: [number, number] = [1.25, -0.3];
const CHIMNEY_TOP = 3.45;

const POSTS: Xf[] = [
  ...[WX - 1.2, WX + 1.2].flatMap((x): Xf[] => [{ p: [x, WALL_Y, FRONT] }, { p: [x, WALL_Y, -FRONT] }]),
  { p: [WX + 0.02, WALL_Y, FRONT + 0.02] },
  { p: [WX + 0.02, WALL_Y, -FRONT - 0.02] },
];
const BEAMS: Xf[] = [
  { p: [WX, 1.68, FRONT + 0.03], s: [2.5, 0.14, 0.08] },
  { p: [WX, 1.68, -FRONT - 0.03], s: [2.5, 0.14, 0.08] },
  { p: [WX + 0.6, 1.0, -FRONT - 0.03], r: [0, 0, 0.9], s: [1.5, 0.1, 0.07] },
  { p: [WX - 0.6, 1.0, -FRONT - 0.03], r: [0, 0, -0.9], s: [1.5, 0.1, 0.07] },
];

const WINDOWS: Win[] = [{ p: [WX - 1.2, 1.05, 0], ry: -Math.PI / 2, w: 0.36, h: 0.4 }];
const FORGE_GLOW: Win[] = [
  { p: [0.3, 1.0, FRONT], w: 0.7, h: 0.45 },
  { p: [WX + 0.6, 1.05, -FRONT], ry: Math.PI, w: 0.5, h: 0.4 },
];

// "</>" picked out in teal on the shop sign.
const GLYPH: Xf[] = [
  { p: [-0.2, 0.045, 0], r: [0, 0, 0.6], s: [0.12, 0.035, 0.02] },
  { p: [-0.2, -0.045, 0], r: [0, 0, -0.6], s: [0.12, 0.035, 0.02] },
  { p: [0, 0, 0], r: [0, 0, -1.15], s: [0.2, 0.035, 0.02] },
  { p: [0.2, 0.045, 0], r: [0, 0, -0.6], s: [0.12, 0.035, 0.02] },
  { p: [0.2, -0.045, 0], r: [0, 0, 0.6], s: [0.12, 0.035, 0.02] },
];

const BARRELS: Array<[number, number]> = [
  [1.15, 1.2],
  [1.55, 0.75],
  [0.75, 1.55],
];
const BARREL_BODIES: Xf[] = BARRELS.map(([x, z]) => ({ p: [x, 0.27, z] }));
const BARREL_HOOPS: Xf[] = BARRELS.flatMap(([x, z]) => [0.12, 0.42].map((y): Xf => ({ p: [x, y, z] })));

/** Web Forge: a timber workshop with a red roof, a smoking chimney throwing sparks, an anvil and barrels. */
export function WebForge({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  return (
    <group>
      <Box size={[3, 0.25, 2]} position={[0, 0.125, 0]} color={C.stoneDark} />
      <Box size={[2.4, 1.5, 1.7]} position={[WX, WALL_Y, 0]} color={C.plaster} />
      <Many items={POSTS} color={C.woodDark}>
        <boxGeometry args={[0.14, 1.5, 0.14]} />
      </Many>
      <Many items={BEAMS} color={C.woodDark}>
        <boxGeometry />
      </Many>
      <SlabRoof w={2.15} h={0.95} d={2.75} inner={1.7} innerD={2.4} color={C.roofRed} wall={C.plaster} position={[WX, 1.75, 0]} rotation={[0, Math.PI / 2, 0]} />

      {/* Chimney with smoke and sparks */}
      <Box size={[0.62, CHIMNEY_TOP - 0.25, 0.62]} position={[CHIMNEY[0], (CHIMNEY_TOP + 0.25) / 2, CHIMNEY[1]]} color={C.stone} />
      <Box size={[0.66, 0.5, 0.66]} position={[CHIMNEY[0], 0.5, CHIMNEY[1]]} color={C.stoneDark} />
      <Box size={[0.76, 0.16, 0.76]} position={[CHIMNEY[0], CHIMNEY_TOP, CHIMNEY[1]]} color={C.stoneDark} />
      <Smoke position={[CHIMNEY[0], CHIMNEY_TOP + 0.12, CHIMNEY[1]]} size={0.3} rise={1.7} phase={phase} color="#d9d4cc" />
      <Embers position={[CHIMNEY[0], CHIMNEY_TOP + 0.1, CHIMNEY[1]]} phase={phase} />

      {/* Door, windows and the "</>" sign */}
      <Box size={[0.5, 0.9, 0.07]} position={[-0.75, 0.25 + 0.45, FRONT + 0.03]} color={C.woodDark} />
      <Box size={[0.06, 0.06, 0.04]} position={[-0.58, 0.7, FRONT + 0.08]} color={C.gold} shadow={false} />
      <Windows items={WINDOWS} />
      <Windows items={FORGE_GLOW} glow={C.ember} />
      <group position={[-0.2, 1.47, FRONT + 0.05]}>
        <Box size={[0.68, 0.26, 0.05]} color={C.plank} />
        <group position={[0, 0, 0.035]}>
          <Many items={GLYPH} color={C.teal} shadow={false}>
            <boxGeometry />
          </Many>
        </group>
      </group>

      {/* Anvil on a stump */}
      <group position={[-0.15, 0, 1.4]} rotation={[0, 0.35, 0]}>
        <Cyl rt={0.22} rb={0.25} h={0.42} seg={8} position={[0, 0.21, 0]} color={C.woodDark} />
        <Box size={[0.2, 0.16, 0.2]} position={[0, 0.5, 0]} color={C.iron} />
        <Box size={[0.46, 0.11, 0.24]} position={[0, 0.63, 0]} color={C.iron} />
        <Cone r={0.08} h={0.24} seg={6} position={[0.34, 0.63, 0]} rotation={[0, 0, -Math.PI / 2]} color={C.iron} />
      </group>

      {/* Barrels */}
      <Many items={BARREL_BODIES} color={C.wood}>
        <cylinderGeometry args={[0.2, 0.2, 0.54, 10]} />
      </Many>
      <Many items={BARREL_HOOPS} color={C.iron} shadow={false}>
        <cylinderGeometry args={[0.215, 0.215, 0.05, 10]} />
      </Many>
    </group>
  );
}
