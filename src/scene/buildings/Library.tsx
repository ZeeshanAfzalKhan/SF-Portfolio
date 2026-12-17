import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Ball, Box, Cone, Cyl, Dome, Many, Windows, type Win, type Xf } from '../parts';

const FLOOR = 0.33;
const BODY_H = 2;
const TOP = FLOOR + BODY_H;
const COL_R = 1.55;

// Eight columns, offset half a bay so the front (+Z) stays open for the door.
const around = (n: number, r: number, y: number, offset = 0): Xf[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + offset) / n) * Math.PI * 2;
    return { p: [Math.sin(a) * r, y, Math.cos(a) * r], r: [0, a, 0] };
  });
const COLUMNS = around(8, COL_R, FLOOR + BODY_H / 2, 0.5);
const COL_ENDS = [...around(8, COL_R, FLOOR + 0.06, 0.5), ...around(8, COL_R, TOP - 0.06, 0.5)];

const WINDOWS: Win[] = around(8, 1.42, FLOOR + 1.1)
  .slice(1)
  .map(({ p, r }): Win => ({ p, ry: r![1], w: 0.28, h: 0.72 }));

/** Library: a round, columned reading hall under a teal dome with a gold finial. */
export function Library(_: { def: BuildingDef }) {
  return (
    <group>
      <Cyl rt={1.75} rb={1.78} h={0.18} seg={16} position={[0, 0.09, 0]} color={C.stoneDark} />
      <Cyl rt={1.64} rb={1.66} h={0.15} seg={16} position={[0, 0.18 + 0.075, 0]} color={C.stone} />
      <Cyl rt={1.4} rb={1.4} h={BODY_H} seg={16} position={[0, FLOOR + BODY_H / 2, 0]} color={C.plaster} />
      <Many items={COLUMNS} color={C.marble}>
        <cylinderGeometry args={[0.1, 0.12, BODY_H, 8]} />
      </Many>
      <Many items={COL_ENDS} color={C.marble}>
        <boxGeometry args={[0.28, 0.12, 0.28]} />
      </Many>

      {/* Cornice, drum, dome and finial */}
      <Cyl rt={1.76} rb={1.7} h={0.26} seg={16} position={[0, TOP + 0.13, 0]} color={C.marble} />
      <Cyl rt={1.28} rb={1.3} h={0.26} seg={16} position={[0, TOP + 0.26 + 0.13, 0]} color={C.stone} />
      <Dome r={1.25} position={[0, TOP + 0.52, 0]} color={C.roofTeal} />
      <Cyl rt={0.18} rb={0.22} h={0.22} seg={8} position={[0, TOP + 0.52 + 1.25 + 0.06, 0]} color={C.marble} />
      <Ball r={0.11} position={[0, 4.36, 0]} color={C.gold} />
      <Cone r={0.05} h={0.26} seg={6} position={[0, 4.56, 0]} color={C.gold} shadow={false} />

      {/* Door, windows and an open book over the door */}
      <Box size={[0.6, 1.0, 0.1]} position={[0, FLOOR + 0.5, 1.42]} color={C.woodDark} />
      <Cyl rt={0.3} rb={0.3} h={0.1} seg={12} position={[0, FLOOR + 1.0, 1.42]} rotation={[Math.PI / 2, 0, 0]} color={C.woodDark} />
      <Box size={[0.04, 1.0, 0.03]} position={[0, FLOOR + 0.5, 1.48]} color={C.wood} shadow={false} />
      <Windows items={WINDOWS} />
      <group position={[0, TOP + 0.14, 1.77]}>
        <Box size={[0.26, 0.18, 0.03]} position={[-0.12, 0, 0]} rotation={[0, 0.35, 0]} color={C.white} shadow={false} />
        <Box size={[0.26, 0.18, 0.03]} position={[0.12, 0, 0]} rotation={[0, -0.35, 0]} color={C.white} shadow={false} />
        <Box size={[0.04, 0.24, 0.02]} position={[0, -0.04, 0.03]} color={C.roofRed} shadow={false} />
      </group>
    </group>
  );
}
