import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Banner, Box, Many, SlabRoof, Windows, type Win, type Xf } from '../parts';

// The hall sits towards the back of its base, leaving a porch strip at the front.
const HZ = -0.2;
const FRONT = HZ + 1.2;
const BACK = HZ - 1.2;
const WALL_Y = 0.4 + 0.9;

const POSTS: Xf[] = [
  ...[-2, 2].flatMap((x): Xf[] => [{ p: [x, WALL_Y, FRONT] }, { p: [x, WALL_Y, BACK] }]),
  ...[-0.62, 0.62].flatMap((x): Xf[] => [{ p: [x, WALL_Y, FRONT + 0.02] }, { p: [x, WALL_Y, BACK - 0.02] }]),
  { p: [2.02, WALL_Y, HZ] },
  { p: [-2.02, WALL_Y, HZ] },
];

const BEAMS: Xf[] = [
  { p: [0, 2.12, FRONT + 0.03], s: [4.1, 0.16, 0.1] },
  { p: [0, 2.12, BACK - 0.03], s: [4.1, 0.16, 0.1] },
  { p: [0, 0.5, BACK - 0.03], s: [4.1, 0.14, 0.1] },
  { p: [2.03, 2.12, HZ], s: [0.1, 0.16, 2.5] },
  { p: [-2.03, 2.12, HZ], s: [0.1, 0.16, 2.5] },
  { p: [0, 1.32, BACK - 0.03], s: [4.1, 0.1, 0.08] },
];

const PILLARS: Xf[] = [-1.72, -0.62, 0.62, 1.72].map((x) => ({ p: [x, 0.4 + 0.9, 1.22] }));

const WINDOWS: Win[] = [
  ...[-1.32, 1.32].map((x): Win => ({ p: [x, 1.7, BACK - 0.02], ry: Math.PI, w: 0.38, h: 0.42 })),
  ...[-1.32, 1.32].map((x): Win => ({ p: [x, 0.92, BACK - 0.02], ry: Math.PI, w: 0.38, h: 0.34 })),
  { p: [0, 1.32, BACK - 0.02], ry: Math.PI, w: 0.42, h: 0.62 },
  { p: [2.02, 1.3, HZ - 0.6], ry: Math.PI / 2, w: 0.34, h: 0.5 },
  { p: [2.02, 1.3, HZ + 0.6], ry: Math.PI / 2, w: 0.34, h: 0.5 },
  { p: [-2.02, 1.3, HZ - 0.6], ry: -Math.PI / 2, w: 0.34, h: 0.5 },
  { p: [-2.02, 1.3, HZ + 0.6], ry: -Math.PI / 2, w: 0.34, h: 0.5 },
  { p: [2.02, 2.55, HZ], ry: Math.PI / 2, w: 0.34, h: 0.34 },
  { p: [-2.02, 2.55, HZ], ry: -Math.PI / 2, w: 0.34, h: 0.34 },
];

const BOARD_POSTS: Xf[] = [{ p: [-0.36, 0.45, 0] }, { p: [0.36, 0.45, 0] }];

const NOTES: Xf[] = [
  { p: [-0.18, 0.1, 0.04], r: [0, 0, 0.08], s: [0.2, 0.24, 0.02] },
  { p: [0.14, 0.12, 0.04], r: [0, 0, -0.1], s: [0.22, 0.18, 0.02] },
  { p: [0.02, -0.14, 0.04], r: [0, 0, 0.05], s: [0.26, 0.16, 0.02] },
];

/** Guild Hall: a long timber-framed hall with a navy roof, a pillared porch and two banners. */
export function GuildHall(_: { def: BuildingDef }) {
  return (
    <group>
      {/* 4.38 × 2.78 rather than 4.4 × 2.8 so the corners stay inside the 2.6 footprint */}
      <Box size={[4.38, 0.4, 2.78]} position={[0, 0.2, 0]} color={C.stoneDark} />
      <Box size={[4, 1.8, 2.4]} position={[0, WALL_Y, HZ]} color={C.plaster} />
      <Many items={POSTS} color={C.woodDark}>
        <boxGeometry args={[0.16, 1.8, 0.16]} />
      </Many>
      <Many items={BEAMS} color={C.woodDark}>
        <boxGeometry />
      </Many>
      <SlabRoof w={2.62} h={1.2} d={4.16} inner={2.4} innerD={4} color={C.roofNavy} wall={C.plaster} position={[0, 2.2, HZ + 0.08]} rotation={[0, Math.PI / 2, 0]} />

      {/* Porch */}
      <Many items={PILLARS} color={C.wood}>
        <cylinderGeometry args={[0.09, 0.11, 1.8, 8]} />
      </Many>
      <Box size={[0.82, 1.25, 0.08]} position={[0, 0.4 + 0.625, FRONT + 0.04]} color={C.woodDark} />
      <Box size={[0.03, 1.25, 0.02]} position={[0, 0.4 + 0.625, FRONT + 0.09]} color={C.wood} shadow={false} />
      <Box size={[1.1, 0.3, 0.06]} position={[0, 1.86, FRONT + 0.06]} color={C.plank} />
      <Box size={[0.8, 0.08, 0.02]} position={[0, 1.86, FRONT + 0.1]} color={C.teal} shadow={false} />
      <Banner position={[-1.17, 2.02, FRONT + 0.03]} color={C.sfBlue} w={0.42} h={1.0} />
      <Banner position={[1.17, 2.02, FRONT + 0.03]} color={C.teal} w={0.42} h={1.0} />

      <Windows items={WINDOWS} />

      {/* Chimney */}
      <Box size={[0.42, 1.0, 0.42]} position={[1.3, 3.05, HZ - 0.6]} color={C.stoneDark} />
      <Box size={[0.52, 0.12, 0.52]} position={[1.3, 3.6, HZ - 0.6]} color={C.stone} />

      {/* Job board by the porch */}
      <group position={[-1.55, 0, 1.45]} rotation={[0, 0.35, 0]}>
        <Many items={BOARD_POSTS} color={C.woodDark}>
          <boxGeometry args={[0.08, 0.9, 0.08]} />
        </Many>
        <group position={[0, 0.72, 0.02]}>
          <Box size={[0.8, 0.5, 0.06]} color={C.plank} />
          <Many items={NOTES} color="#fff8e8" shadow={false}>
            <boxGeometry />
          </Many>
        </group>
      </group>
    </group>
  );
}
