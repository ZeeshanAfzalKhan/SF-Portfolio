import type { BuildingDef } from '../../village';
import { C, painted } from '../materials';
import { Arch, Ball, Banners, Bob, ConeRoof, Cyl, Lanterns, Many, phaseOf, Spin, Windows, type Win, type Xf } from '../parts';

const BASE = 0.65; // top of the octagonal base
const TOWER_H = 4.5;
const TOP = BASE + TOWER_H;
/** Tower radius at height y (it tapers from 1.1 to 0.9). */
const towerR = (y: number) => 1.1 - ((y - BASE) / TOWER_H) * 0.2;

const BANDS: Xf[] = [1.7, 3.1, 4.5].map((y) => {
  const r = towerR(y) + 0.05;
  return { p: [0, y, 0], s: [r, 1, r] };
});

const onTower = (y: number, a: number, w: number, h: number): Win => {
  const r = towerR(y) + 0.02;
  return { p: [Math.sin(a) * r, y, Math.cos(a) * r], ry: a, w, h };
};
const deg = (d: number) => (d * Math.PI) / 180;
const WINDOWS: Win[] = [
  ...[40, 160, 280].map((a) => onTower(2.4, deg(a), 0.22, 0.42)),
  ...[100, 220, 340].map((a) => onTower(3.8, deg(a), 0.22, 0.42)),
  ...[0, 90, 180, 270].map((a) => {
    const r = 0.77;
    return { p: [Math.sin(deg(a)) * r, TOP + 0.6, Math.cos(deg(a)) * r], ry: deg(a), w: 0.2, h: 0.3 } as Win;
  }),
];

const BANNERS = [-0.42, 0.42].map((x) => ({
  p: [x, TOP - 0.06, towerR(TOP - 0.5) + 0.06] as [number, number, number],
  r: [-0.04, 0, 0] as [number, number, number],
  color: C.sfBlue,
  w: 0.36,
  h: 0.95,
}));

const RAIL_POSTS: Xf[] = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return { p: [Math.sin(a) * 1.22, TOP + 0.36, Math.cos(a) * 1.22] };
});

const PUFFS: Xf[] = [
  { p: [-0.31, 0, 0], s: 0.24 },
  { p: [0, 0.06, 0], s: 0.3 },
  { p: [0.32, 0, 0.02], s: 0.24 },
  { p: [0.09, -0.03, 0.19], s: 0.21 },
  { p: [-0.07, -0.02, -0.17], s: 0.2 },
];

/** Salesforce Spire: a white, blue-banded tower on a stone base, with a balcony, a flared roof, a spinning teal crystal and a little cloud. */
export function SalesforceSpire({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  return (
    <group>
      <Cyl rt={1.48} rb={1.6} h={0.5} seg={8} position={[0, 0.25, 0]} color={C.baseStone} surface="stone" />
      <Cyl rt={1.28} rb={1.34} h={0.18} seg={8} position={[0, 0.56, 0]} color={C.wallStone} surface="stone" />
      <Cyl rt={0.9} rb={1.1} h={TOWER_H} seg={16} position={[0, BASE + TOWER_H / 2, 0]} color={C.white} surface="plaster" />
      <Cyl rt={1.18} rb={1.22} h={0.42} seg={16} position={[0, BASE + 0.21, 0]} color={C.wallStone} surface="stone" />
      <Many items={BANDS} color={C.sfBlue} surface="plain">
        <cylinderGeometry args={[1, 1, 0.26, 16]} />
      </Many>

      {/* Arched door under a stone surround, with lanterns */}
      <Arch w={0.72} h={1.18} depth={0.12} position={[0, BASE, towerR(1) + 0.06]} color={C.wallStone} surface="stone" />
      <Arch w={0.52} h={1.02} depth={0.1} position={[0, BASE, towerR(1) + 0.1]} color={C.wood} surface="planks" />
      <Lanterns items={[{ p: [-0.48, BASE + 0.95, towerR(1.6) + 0.12] }, { p: [0.48, BASE + 0.95, towerR(1.6) + 0.12] }]} />
      <Windows items={WINDOWS} frame={C.sfBlue} />

      {/* Balcony with banners hanging below it */}
      <Cyl rt={1.34} rb={1.16} h={0.24} seg={16} position={[0, TOP + 0.09, 0]} color={C.wallStone} surface="stone" />
      <Many items={RAIL_POSTS} color={C.white} surface="plain">
        <cylinderGeometry args={[0.045, 0.045, 0.36, 6]} />
      </Many>
      <mesh position={[0, TOP + 0.54, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={painted('plain', C.sfBlue)}>
        <torusGeometry args={[1.22, 0.06, 8, 32]} />
      </mesh>
      <Banners items={BANNERS} />

      {/* Lantern room and roof */}
      <Cyl rt={0.72} rb={0.78} h={0.8} seg={16} position={[0, TOP + 0.58, 0]} color={C.white} surface="plaster" />
      <ConeRoof r={0.98} h={1.95} seg={16} position={[0, TOP + 0.98, 0]} color={C.roofBlue} />
      <Ball r={0.11} position={[0, TOP + 0.98 + 1.98, 0]} color={C.gold} surface="plain" />

      {/* Spinning crystal and its cloud */}
      <Bob position={[0, 8.3, 0]} amp={0.06} speed={1.6} phase={phase}>
        <Spin speed={1.3}>
          <mesh scale={[0.3, 0.46, 0.3]} castShadow material={painted('plain', C.teal, C.teal)}>
            <octahedronGeometry args={[1, 0]} />
          </mesh>
        </Spin>
      </Bob>
      <Bob position={[0, 9.12, 0]} amp={0.05} speed={0.9} phase={phase + 1.3}>
        <Many items={PUFFS} color={C.white} surface="plain">
          <icosahedronGeometry args={[1, 1]} />
        </Many>
      </Bob>
    </group>
  );
}
