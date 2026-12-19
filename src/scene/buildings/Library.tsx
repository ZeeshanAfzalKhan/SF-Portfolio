import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { Arch, Ball, BevelGeo, Box, Cone, Cyl, Dome, Lanterns, Many, Windows, type Win, type Xf } from '../parts';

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

// Gold ribs running up the dome.
const RIBS: Xf[] = Array.from({ length: 8 }, (_, i) => ({ p: [0, TOP + 0.52, 0], r: [0, (i / 8) * Math.PI * 2 + Math.PI / 8, 0] }));

/** Library: a round, columned reading hall on stone steps under a ribbed teal dome with a gold finial. */
export function Library(_: { def: BuildingDef }) {
  return (
    <group>
      <Cyl rt={1.75} rb={1.78} h={0.18} seg={20} position={[0, 0.09, 0]} color={C.baseStone} surface="stone" />
      <Cyl rt={1.64} rb={1.66} h={0.15} seg={20} position={[0, 0.18 + 0.075, 0]} color={C.wallStone} surface="stone" />
      <Cyl rt={1.4} rb={1.4} h={BODY_H} seg={20} position={[0, FLOOR + BODY_H / 2, 0]} color={C.plaster} surface="plaster" />
      <Cyl rt={1.46} rb={1.48} h={0.36} seg={20} position={[0, FLOOR + 0.18, 0]} color={C.wallStone} surface="stone" />
      <Many items={COLUMNS} color={C.marble} surface="plaster">
        <cylinderGeometry args={[0.12, 0.14, BODY_H, 10]} />
      </Many>
      <Many items={COL_ENDS} color={C.marble} surface="stone">
        <BevelGeo args={[0.32, 0.14, 0.32]} r={0.035} />
      </Many>

      {/* Cornice, drum, ribbed dome and finial */}
      <Cyl rt={1.7} rb={1.62} h={0.28} seg={20} position={[0, TOP + 0.13, 0]} color={C.marble} surface="stone" />
      <Cyl rt={1.28} rb={1.3} h={0.26} seg={20} position={[0, TOP + 0.26 + 0.13, 0]} color={C.wallStone} surface="stone" />
      <Dome r={1.25} position={[0, TOP + 0.52, 0]} color={C.roofTeal} surface="shingles" />
      <Many items={RIBS} color={C.gold} surface="plain">
        <torusGeometry args={[1.26, 0.045, 6, 18, Math.PI / 2]} />
      </Many>
      <Cyl rt={0.2} rb={0.24} h={0.22} seg={10} position={[0, TOP + 0.52 + 1.25 + 0.06, 0]} color={C.marble} surface="stone" />
      <Ball r={0.12} position={[0, 4.36, 0]} color={C.gold} surface="plain" />
      <Cone r={0.05} h={0.26} seg={6} position={[0, 4.56, 0]} color={C.gold} surface="plain" shadow={false} />

      {/* Arched door with lanterns, windows and an open book over the door */}
      <Arch w={0.78} h={1.5} depth={0.12} position={[0, FLOOR, 1.4]} color={C.wallStone} surface="stone" />
      <Arch w={0.6} h={1.3} depth={0.1} position={[0, FLOOR, 1.44]} color={C.wood} surface="planks" />
      <Box size={[0.04, 1.0, 0.03]} position={[0, FLOOR + 0.5, 1.5]} color={C.woodDark} surface="plain" shadow={false} />
      <Lanterns items={[{ p: [-0.5, FLOOR + 1.05, 1.42] }, { p: [0.5, FLOOR + 1.05, 1.42] }]} />
      <Windows items={WINDOWS} />
      <group position={[0, TOP + 0.14, 1.71]}>
        <Box size={[0.28, 0.2, 0.04]} position={[-0.13, 0, 0]} rotation={[0, 0.35, 0]} color={C.white} surface="plain" bevel={0.01} shadow={false} />
        <Box size={[0.28, 0.2, 0.04]} position={[0.13, 0, 0]} rotation={[0, -0.35, 0]} color={C.white} surface="plain" bevel={0.01} shadow={false} />
        <Box size={[0.04, 0.25, 0.02]} position={[0, -0.04, 0.03]} color={C.roofRed} surface="plain" shadow={false} />
      </group>
    </group>
  );
}
