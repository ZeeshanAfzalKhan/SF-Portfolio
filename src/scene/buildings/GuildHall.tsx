import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Banners, Barrels, BevelGeo, Box, Crates, Lanterns, Many, SlabRoof, Windows, type Win, type Xf } from '../parts';

// The hall sits towards the back of its plinth, leaving a porch strip at the front.
const HZ = -0.15;
const HW = 2.0; // half-width of the stone ground floor
const HD = 1.2; // half-depth of the stone ground floor
const FRONT = HZ + HD;
const BACK = HZ - HD;
const PLINTH = 0.42;
const PLINTH_D = 3.0; // depth of the stone plinth
const PLINTH_Z = 0.02;
/** The plinth's front edge, from the building's centre: the door point stands just beyond it (village.test). */
export const PLINTH_FRONT = PLINTH_Z + PLINTH_D / 2;
const FLOOR2 = 1.45; // top of the stone storey
const EAVE = 2.5; // top of the timber storey
const JETTY = 0.1; // the timber storey overhangs the stone one

// Pale corner stones up the four corners of the stone storey.
const QUOINS: Xf[] = [-1, 1].flatMap((sx) =>
  [-1, 1].flatMap((sz) =>
    [0, 1].map((i): Xf => ({
      p: [sx * (HW - 0.12), PLINTH + 0.26 + i * 0.52, HZ + sz * (HD - 0.12)],
      s: i % 2 ? [0.3, 0.46, 0.3] : [0.34, 0.46, 0.34],
    })),
  ),
);

// Timber frame on the upper storey: corner and mid posts, sill and head beams, and braces.
const UW = HW + JETTY;
const UD = HD + JETTY;
const MID = (FLOOR2 + EAVE) / 2;
const FRAME: Xf[] = [
  ...[-1, 1].flatMap((sx) => [-1, 1].map((sz): Xf => ({ p: [sx * UW, MID, HZ + sz * UD], s: [0.18, EAVE - FLOOR2, 0.18] }))),
  ...[-0.68, 0.68].flatMap((x): Xf[] => [
    { p: [x, MID, HZ + UD + 0.02], s: [0.14, EAVE - FLOOR2, 0.1] },
    { p: [x, MID, HZ - UD - 0.02], s: [0.14, EAVE - FLOOR2, 0.1] },
  ]),
  ...[FLOOR2 + 0.06, EAVE - 0.06].flatMap((y): Xf[] => [
    { p: [0, y, HZ + UD + 0.03], s: [UW * 2 + 0.1, 0.16, 0.14] },
    { p: [0, y, HZ - UD - 0.03], s: [UW * 2 + 0.1, 0.16, 0.14] },
    { p: [UW + 0.03, y, HZ], s: [0.14, 0.16, UD * 2 + 0.1] },
    { p: [-UW - 0.03, y, HZ], s: [0.14, 0.16, UD * 2 + 0.1] },
  ]),
  // Diagonal braces in the end bays, front and back.
  ...[-1, 1].flatMap((sx) =>
    [1, -1].map((sz): Xf => ({ p: [sx * 1.4, MID, HZ + sz * (UD + 0.02)], r: [0, 0, sx * 0.75], s: [0.1, 1.15, 0.08] })),
  ),
];

const WINDOWS: Win[] = [
  // Upper storey: three across the front and back, two on each end.
  ...[-1.05, 0, 1.05].flatMap((x): Win[] => [
    { p: [x, 1.98, HZ + UD], w: 0.36, h: 0.46 },
    { p: [x, 1.98, HZ - UD], ry: Math.PI, w: 0.36, h: 0.46 },
  ]),
  ...[-0.55, 0.55].flatMap((z): Win[] => [
    { p: [UW, 1.98, HZ + z], ry: Math.PI / 2, w: 0.34, h: 0.44 },
    { p: [-UW, 1.98, HZ + z], ry: -Math.PI / 2, w: 0.34, h: 0.44 },
  ]),
];
const STONE_WINDOWS: Win[] = [
  ...[-1.25, 1.25].map((x): Win => ({ p: [x, 0.98, FRONT], w: 0.4, h: 0.42 })),
  ...[-1.25, 0, 1.25].map((x): Win => ({ p: [x, 0.98, BACK], ry: Math.PI, w: 0.36, h: 0.38 })),
  { p: [HW, 0.98, HZ], ry: Math.PI / 2, w: 0.36, h: 0.38 },
  { p: [-HW, 0.98, HZ], ry: -Math.PI / 2, w: 0.36, h: 0.38 },
];

// One set of wooden frames for both storeys keeps all the windows to two draw calls.
const ALL_WINDOWS = [...WINDOWS, ...STONE_WINDOWS];

const BANNERS = [
  { p: [-1.72, EAVE - 0.1, HZ + UD + 0.12] as [number, number, number], color: C.sfBlue, w: 0.42, h: 1.05 },
  { p: [1.72, EAVE - 0.1, HZ + UD + 0.12] as [number, number, number], color: C.teal, w: 0.42, h: 1.05 },
];
const DOOR_BANDS: Xf[] = [0.3, 0.72].map((y) => ({ p: [0, PLINTH + y, FRONT + 0.1] }));

// Chimney stack and its paler cap.
const CHIMNEY: Xf[] = [
  { p: [1.2, EAVE + 0.9, HZ - 0.55], s: [0.5, 1.4, 0.5] },
  { p: [1.2, EAVE + 1.62, HZ - 0.55], s: [0.62, 0.14, 0.62] },
];
const CHIMNEY_TONES = [C.baseStone, C.wallStone];

const BOARD_POSTS: Xf[] = [{ p: [-0.36, 0.45, 0] }, { p: [0.36, 0.45, 0] }];
const NOTES: Xf[] = [
  { p: [-0.18, 0.1, 0.05], r: [0, 0, 0.08], s: [0.2, 0.24, 0.02] },
  { p: [0.14, 0.12, 0.05], r: [0, 0, -0.1], s: [0.22, 0.18, 0.02] },
  { p: [0.02, -0.14, 0.05], r: [0, 0, 0.05], s: [0.26, 0.16, 0.02] },
];

/** Guild Hall: a stone ground floor under a jettied timber-framed storey and a big navy roof, with banners, lanterns and a job board. */
export function GuildHall(_: { def: BuildingDef }) {
  return (
    <group>
      <Box size={[4.62, PLINTH, PLINTH_D]} position={[0, PLINTH / 2, PLINTH_Z]} color={C.baseStone} surface="stone" bevel={0.1} />

      {/* Stone storey with corner stones */}
      <Box size={[HW * 2, FLOOR2 - PLINTH, HD * 2]} position={[0, (FLOOR2 + PLINTH) / 2, HZ]} color={C.wallStone} surface="stone" bevel={0.06} />
      <Many items={QUOINS} color="#f3ecdf" surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>

      {/* Jettied timber storey */}
      <Box size={[UW * 2, EAVE - FLOOR2, UD * 2]} position={[0, MID, HZ]} color={C.plaster} surface="plaster" />
      <Many items={FRAME} color={C.woodDark} surface="planks">
        <BevelGeo args={[1, 1, 1]} r={0.1} />
      </Many>
      <SlabRoof h={1.45} inner={UD * 2} innerD={UW * 2} color={C.roofNavy} wall={C.plaster} t={0.24} position={[0, EAVE, HZ]} rotation={[0, Math.PI / 2, 0]} />

      {/* Door under a little shingled porch roof */}
      <Box size={[0.92, 0.12, 0.1]} position={[0, PLINTH + 1.02, FRONT + 0.06]} color={C.baseStone} surface="stone" bevel={0.03} />
      <Box size={[0.76, 0.96, 0.1]} position={[0, PLINTH + 0.48, FRONT + 0.04]} color={C.wood} surface="planks" bevel={0.02} />
      <Many items={DOOR_BANDS} color={C.iron} surface="plain" shadow={false}>
        <boxGeometry args={[0.8, 0.06, 0.04]} />
      </Many>
      <Box size={[1.3, 0.12, 0.6]} position={[0, FLOOR2 + 0.02, FRONT + 0.36]} rotation={[0.32, 0, 0]} color={C.roofNavy} surface="shingles" bevel={0.04} />
      <Box size={[1.0, 0.3, 0.07]} position={[0, FLOOR2 + 0.32, HZ + UD + 0.12]} color={C.plank} surface="planks" bevel={0.02} />
      <Box size={[0.72, 0.08, 0.02]} position={[0, FLOOR2 + 0.32, HZ + UD + 0.16]} color={C.gold} surface="plain" shadow={false} />
      <Lanterns items={[{ p: [-0.62, PLINTH + 0.95, FRONT + 0.1] }, { p: [0.62, PLINTH + 0.95, FRONT + 0.1] }]} />

      <Banners items={BANNERS} />

      <Windows items={ALL_WINDOWS} />

      {/* Chimney */}
      <Many items={CHIMNEY} colors={CHIMNEY_TONES} color={C.white} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.1} />
      </Many>

      {/* Supplies and a job board by the porch */}
      <Barrels items={[{ p: [1.55, PLINTH, 1.2] }, { p: [1.95, PLINTH, 1.12], s: 0.85 }]} />
      <Crates items={[{ p: [1.25, PLINTH, 1.25], r: [0, 0.4, 0], s: 0.8 }]} />
      <group position={[-1.6, PLINTH, 1.22]} rotation={[0, 0.3, 0]}>
        <Many items={BOARD_POSTS} color={C.woodDark} surface="planks">
          <BevelGeo args={[0.09, 0.9, 0.09]} r={0.02} />
        </Many>
        <group position={[0, 0.72, 0.02]}>
          <Box size={[0.82, 0.52, 0.07]} color={C.plank} surface="planks" bevel={0.02} />
          <Many items={NOTES} color="#fff8e8" surface="plain" shadow={false}>
            <boxGeometry />
          </Many>
        </group>
      </group>
    </group>
  );
}
