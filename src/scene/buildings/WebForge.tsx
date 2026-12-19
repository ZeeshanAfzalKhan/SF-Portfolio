import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Barrels, BevelGeo, Box, Cone, Crates, Cyl, Lanterns, Many, phaseOf, SlabRoof, Windows, type Win, type Xf } from '../parts';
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

const WINDOWS: Win[] = [{ p: [WX - 1.2, 1.1, 0], ry: -Math.PI / 2, w: 0.36, h: 0.4 }];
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

// The chimney's footing and its cap.
const CHIMNEY_COURSES: Xf[] = [
  { p: [CHIMNEY[0], 0.5, CHIMNEY[1]], s: [0.7, 0.55, 0.7] },
  { p: [CHIMNEY[0], CHIMNEY_TOP, CHIMNEY[1]], s: [0.78, 0.18, 0.78] },
];
const DOOR_BANDS: Xf[] = [0.5, 0.92].map((y) => ({ p: [-0.75, y, FRONT + 0.09] }));
const ANVIL: Xf[] = [
  { p: [0, 0.5, 0], s: [0.2, 0.16, 0.2] },
  { p: [0, 0.63, 0], s: [0.48, 0.12, 0.25] },
];

// Pale corner stones up the chimney's two front corners.
const QUOINS: Xf[] = [-1, 1].flatMap((sx) =>
  [0, 1, 2, 3, 4].map((i): Xf => ({
    p: [CHIMNEY[0] + sx * 0.27, 0.55 + i * 0.56, CHIMNEY[1] + 0.27],
    s: i % 2 ? [0.16, 0.28, 0.16] : [0.2, 0.28, 0.2],
  })),
);

/** Web Forge: a stone-and-timber workshop with a thick red roof, a big smoking chimney throwing sparks, an anvil, barrels and crates. */
export function WebForge({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  return (
    <group>
      <Box size={[3, 0.25, 2]} position={[0, 0.125, 0]} color={C.baseStone} surface="stone" bevel={0.08} />
      <Box size={[2.4, 1.5, 1.7]} position={[WX, WALL_Y, 0]} color={C.plaster} surface="plaster" />
      <Box size={[2.48, 0.42, 1.78]} position={[WX, 0.25 + 0.21, 0]} color={C.wallStone} surface="stone" bevel={0.05} />
      <Many items={POSTS} color={C.woodDark} surface="planks">
        <BevelGeo args={[0.16, 1.5, 0.16]} r={0.035} />
      </Many>
      <Many items={BEAMS} color={C.woodDark} surface="planks">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>
      <SlabRoof h={1.05} inner={1.7} innerD={2.4} color={C.roofRed} wall={C.plaster} t={0.22} position={[WX, 1.75, 0]} rotation={[0, Math.PI / 2, 0]} />

      {/* Chimney with corner stones, smoke and sparks */}
      <Box size={[0.62, CHIMNEY_TOP - 0.25, 0.62]} position={[CHIMNEY[0], (CHIMNEY_TOP + 0.25) / 2, CHIMNEY[1]]} color={C.wallStone} surface="stone" bevel={0.05} />
      <Many items={CHIMNEY_COURSES} color={C.baseStone} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>
      <Many items={QUOINS} color="#f3ecdf" surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.1} />
      </Many>
      <Smoke position={[CHIMNEY[0], CHIMNEY_TOP + 0.12, CHIMNEY[1]]} size={0.3} rise={1.7} phase={phase} color="#d9d4cc" />
      <Embers position={[CHIMNEY[0], CHIMNEY_TOP + 0.1, CHIMNEY[1]]} phase={phase} />

      {/* Door, windows and the "</>" sign */}
      <Box size={[0.52, 0.92, 0.08]} position={[-0.75, 0.25 + 0.46, FRONT + 0.04]} color={C.wood} surface="planks" bevel={0.02} />
      <Many items={DOOR_BANDS} color={C.iron} surface="plain" shadow={false}>
        <boxGeometry args={[0.56, 0.06, 0.04]} />
      </Many>
      <Box size={[0.06, 0.06, 0.04]} position={[-0.58, 0.72, FRONT + 0.1]} color={C.gold} surface="plain" shadow={false} />
      <Windows items={WINDOWS} />
      <Windows items={FORGE_GLOW} glow={C.ember} frame={C.baseStone} frameSurface="stone" />
      <group position={[-0.2, 1.5, FRONT + 0.06]}>
        <Box size={[0.7, 0.28, 0.06]} color={C.plank} surface="planks" bevel={0.02} />
        <group position={[0, 0, 0.035]}>
          <Many items={GLYPH} color={C.teal} surface="plain" shadow={false}>
            <boxGeometry />
          </Many>
        </group>
      </group>
      <Lanterns items={[{ p: [-0.38, 1.05, FRONT + 0.1] }]} />

      {/* Anvil on a stump */}
      <group position={[-0.15, 0, 1.4]} rotation={[0, 0.35, 0]}>
        <Cyl rt={0.22} rb={0.25} h={0.42} seg={10} position={[0, 0.21, 0]} color={C.woodDark} surface="planks" />
        <Many items={ANVIL} color={C.iron} surface="plain">
          <BevelGeo args={[1, 1, 1]} r={0.1} />
        </Many>
        <Cone r={0.085} h={0.24} seg={8} position={[0.35, 0.63, 0]} rotation={[0, 0, -Math.PI / 2]} color={C.iron} surface="plain" />
      </group>

      <Barrels items={BARRELS} />
      <Crates items={[{ p: [-1.25, 0.25, 0.62], r: [0, 0.2, 0], s: 0.8 }]} />
    </group>
  );
}

const BARRELS: Xf[] = [
  { p: [1.15, 0, 1.2] },
  { p: [1.55, 0, 0.75], s: 0.9 },
  { p: [0.78, 0, 1.52], s: 0.85 },
];
