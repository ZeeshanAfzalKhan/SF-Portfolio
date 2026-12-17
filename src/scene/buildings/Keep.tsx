import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Banner, Box, Cone, Cyl, Flag, Many, phaseOf, Windows, type Win, type Xf } from '../parts';
import { Smoke } from '../effects';

const WALL_TOP = 2.8;
// Corner towers sit just inside the wall corners so their roofs stay within the 3.6 footprint.
const T = 1.9;
const CORNERS: Array<[number, number]> = [
  [T, T],
  [-T, T],
  [T, -T],
  [-T, -T],
];

// Merlons every 0.8 along each wall, clear of the corner towers.
const MERLONS: Xf[] = [0, 1, 2, 3].flatMap((side) => {
  const ry = (side * Math.PI) / 2;
  return [-1.2, -0.4, 0.4, 1.2].map((t): Xf => ({
    p: [Math.cos(ry) * t + Math.sin(ry) * 1.85, WALL_TOP + 0.2, -Math.sin(ry) * t + Math.cos(ry) * 1.85],
    r: [0, ry, 0],
  }));
});

const at = (y: number): Xf[] => CORNERS.map(([x, z]) => ({ p: [x, y, z] }));
const TOWERS = at(2.3);
const TOWER_CAPS = at(4.15);
const TOWER_ROOFS = at(5.05);
const FINIALS = at(5.85);

const WINDOWS: Win[] = [
  // Sides and back of the curtain wall (the front holds the gate and banners).
  ...[-0.9, 0.9].flatMap((t): Win[] => [
    { p: [2.0, 1.9, t], ry: Math.PI / 2, w: 0.34, h: 0.5 },
    { p: [-2.0, 1.9, t], ry: -Math.PI / 2, w: 0.34, h: 0.5 },
    { p: [t, 1.9, -2.0], ry: Math.PI, w: 0.34, h: 0.5 },
  ]),
  // One per corner tower, looking outward.
  ...CORNERS.map(([x, z]): Win => {
    const a = Math.atan2(x, z);
    return { p: [x + Math.sin(a) * 0.66, 3.1, z + Math.cos(a) * 0.66], ry: a, w: 0.26, h: 0.42 };
  }),
  // Round the central tower.
  ...[0, 1, 2, 3].map((i): Win => {
    const a = (i * Math.PI) / 2;
    return { p: [Math.sin(a) * 1.2, 4.6, Math.cos(a) * 1.2], ry: a, w: 0.32, h: 0.5 };
  }),
];

/** The Keep: a stone castle on a plinth, four blue-roofed corner towers and a tall red-roofed central tower. */
export function Keep({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  return (
    <group>
      {/* Plinth, steps and curtain wall */}
      <Box size={[5, 0.6, 5]} position={[0, 0.3, 0]} color={C.stoneDark} />
      <Box size={[1.4, 0.4, 0.3]} position={[0, 0.2, 2.65]} color={C.stoneDark} />
      <Box size={[1.4, 0.2, 0.3]} position={[0, 0.1, 2.95]} color={C.stoneDark} />
      <Box size={[4, 2.2, 4]} position={[0, 0.6 + 1.1, 0]} color={C.stone} />
      <Box size={[4.12, 0.28, 4.12]} position={[0, 0.74, 0]} color={C.stoneDark} />
      <Many items={MERLONS} color={C.stone}>
        <boxGeometry args={[0.42, 0.4, 0.3]} />
      </Many>

      {/* Corner towers */}
      <Many items={TOWERS} color={C.stone}>
        <cylinderGeometry args={[0.6, 0.7, 3.4, 10]} />
      </Many>
      <Many items={TOWER_CAPS} color={C.stoneDark}>
        <cylinderGeometry args={[0.78, 0.72, 0.3, 10]} />
      </Many>
      <Many items={TOWER_ROOFS} color={C.roofBlue}>
        <coneGeometry args={[0.88, 1.5, 10]} />
      </Many>
      <Many items={FINIALS} color={C.gold}>
        <sphereGeometry args={[0.1, 8, 6]} />
      </Many>

      {/* Central tower, roof, pole and flag */}
      <Cyl rt={1.1} rb={1.25} h={3} seg={10} position={[0, WALL_TOP + 1.5, 0]} color={C.stone} />
      <Cyl rt={1.34} rb={1.24} h={0.36} seg={10} position={[0, 5.97, 0]} color={C.stoneDark} />
      <Cone r={1.6} h={1.8} seg={10} position={[0, 6.15 + 0.9, 0]} color={C.roofRed} />
      <Cyl rt={0.045} rb={0.045} h={1.1} seg={6} position={[0, 8.35, 0]} color={C.woodDark} />
      <Box size={[0.14, 0.14, 0.14]} position={[0, 8.95, 0]} rotation={[Math.PI / 4, 0, Math.PI / 4]} color={C.gold} />
      <Flag position={[0.04, 8.6, 0]} color={C.sfBlue} w={0.95} h={0.52} phase={phase} />

      {/* Pennants on the two front towers */}
      {[-T, T].map((x, i) => (
        <group key={x} position={[x, 5.7, T]}>
          <Cyl rt={0.03} rb={0.03} h={0.75} seg={5} position={[0, 0.37, 0]} color={C.woodDark} shadow={false} />
          <Flag position={[0.03, 0.6, 0]} color={C.teal} w={0.5} h={0.26} speed={6} phase={phase + i * 1.7} />
        </group>
      ))}

      {/* Gate */}
      <Box size={[1.3, 1.6, 0.12]} position={[0, 0.6 + 0.8, 2.03]} color={C.stoneDark} />
      <Cyl rt={0.65} rb={0.65} h={0.12} seg={14} position={[0, 2.2, 2.03]} rotation={[Math.PI / 2, 0, 0]} color={C.stoneDark} />
      <Box size={[0.9, 1.25, 0.1]} position={[0, 0.6 + 0.625, 2.1]} color={C.woodDark} />
      <Cyl rt={0.45} rb={0.45} h={0.1} seg={14} position={[0, 1.85, 2.1]} rotation={[Math.PI / 2, 0, 0]} color={C.woodDark} />
      <Box size={[0.92, 0.07, 0.04]} position={[0, 1.05, 2.16]} color={C.iron} shadow={false} />
      <Box size={[0.92, 0.07, 0.04]} position={[0, 1.6, 2.16]} color={C.iron} shadow={false} />

      {/* Banners either side of the gate */}
      <Banner position={[-1.25, 2.6, 2.02]} color={C.sfBlue} w={0.5} h={1.25} />
      <Banner position={[1.25, 2.6, 2.02]} color={C.sfBlue} w={0.5} h={1.25} />

      <Windows items={WINDOWS} frame={C.stoneDark} />

      {/* Chimney against the back-right tower, with a little smoke */}
      <Box size={[0.38, 1.0, 0.38]} position={[1.3, WALL_TOP + 0.5, -1.3]} color={C.stoneDark} />
      <Smoke position={[1.3, WALL_TOP + 1.05, -1.3]} size={0.26} rise={1.6} phase={phase} />
    </group>
  );
}
