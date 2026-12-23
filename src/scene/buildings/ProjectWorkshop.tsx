import * as THREE from 'three';
import { data } from '../../data';
import type { BuildingDef } from '../../village';
import { C } from '../materials';
import { ArchGeo, Arch, Barrels, BevelGeo, Box, Crates, Cyl, Flag, Lanterns, Many, phaseOf, SlabRoof, Windows, type V3, type Win, type Xf } from '../parts';
import { Smoke } from '../effects';

/** Pennant colour per project, in data order. */
export const PROJECT_COLORS = [C.roofRed, C.roofBlue, '#8a5cc7', '#e9a93b', C.roofTeal];

const ROOF = '#5f6f8a'; // slate

// The hall sits towards the back of its plinth, leaving a porch strip at the front door.
const PLINTH = 0.3;
const PLINTH_D = 2.6; // depth of the stone plinth
const PLINTH_Z = -0.05;
/** The plinth's front edge, from the building's centre: the door point stands just beyond it (village.test). */
export const PLINTH_FRONT = PLINTH_Z + PLINTH_D / 2;
const HW = 1.55; // half-width of the stone ground floor
const HD = 0.95; // half-depth of the stone ground floor
const HZ = -0.1;
const FRONT = HZ + HD;
const BACK = HZ - HD;
const FLOOR2 = 1.45; // top of the stone storey
const EAVE = 2.5; // top of the timber storey
const JETTY = 0.08; // the timber storey overhangs the stone one
const UW = HW + JETTY;
const UD = HD + JETTY;
const MID = (FLOOR2 + EAVE) / 2;
const ROOF_H = 1.25;
const ROOF_T = 0.22;
/** Where the pennant poles stand on the ridge roll. */
const RIDGE = EAVE + ROOF_H + ROOF_T * 0.6;
const POLE_H = 1.1;

/** Usable length of the ridge for pennants, centred on the hall. */
const RIDGE_SPAN = 3.0;

/**
 * Where each project's pennant flies along the ridge: `x` is its pole and `w`
 * its width. Each streams towards -x and the first project flies at the +x end,
 * the left of the home view, so they read in data order. Evenly spread and
 * centred for any count.
 */
export function pennantSlots(n: number): Array<{ x: number; w: number }> {
  const step = RIDGE_SPAN / (Math.max(n, 1) - 1 + 0.85);
  const w = Math.min(0.8, step * 0.75);
  const span = (n - 1) * step + w;
  return Array.from({ length: n }, (_, i) => ({ x: span / 2 - i * step, w }));
}

/** Offset `l` (local x, y, z) from `p`, turned by `ry` about Y. */
const along = (p: V3, ry: number, [lx, ly, lz]: V3): V3 => [
  p[0] + lx * Math.cos(ry) + lz * Math.sin(ry),
  p[1] + ly,
  p[2] - lx * Math.sin(ry) + lz * Math.cos(ry),
];

// Tall arched workshop windows on the stone storey: `p` is the arch's foot on the wall.
const ARCH_W = 0.42;
const ARCH_H = 0.72;
const ARCH_Y = PLINTH + 0.28;
const ARCHES: Array<{ p: V3; ry: number }> = [
  ...[-1.0, 0, 1.0].map((x) => ({ p: [x, ARCH_Y, BACK] as V3, ry: Math.PI })),
  ...[-1.05, 1.05].map((x) => ({ p: [x, ARCH_Y, FRONT] as V3, ry: 0 })),
  { p: [HW, ARCH_Y, HZ], ry: Math.PI / 2 },
  { p: [-HW, ARCH_Y, HZ + 0.45], ry: -Math.PI / 2 },
];
const ARCH_SURROUNDS: Xf[] = ARCHES.map(({ p, ry }) => ({ p: along(p, ry, [0, -0.07, 0]), r: [0, ry, 0] }));
const ARCH_GLASS: Xf[] = ARCHES.map(({ p, ry }) => ({ p: along(p, ry, [0, 0, 0.05]), r: [0, ry, 0] }));
const ARCH_BARS: Xf[] = ARCHES.flatMap(({ p, ry }): Xf[] => [
  { p: along(p, ry, [0, ARCH_H / 2, 0.085]), r: [0, ry, 0], s: [0.045, ARCH_H - 0.04, 0.04] },
  { p: along(p, ry, [0, ARCH_H * 0.42, 0.085]), r: [0, ry, 0], s: [ARCH_W, 0.045, 0.04] },
]);

// Pale corner stones up the four corners of the stone storey.
const QUOINS: Xf[] = [-1, 1].flatMap((sx) =>
  [-1, 1].flatMap((sz) =>
    [0, 1].map((i): Xf => ({
      p: [sx * (HW - 0.1), PLINTH + 0.25 + i * 0.5, HZ + sz * (HD - 0.1)],
      s: i % 2 ? [0.28, 0.44, 0.28] : [0.32, 0.44, 0.32],
    })),
  ),
);

// Timber frame on the plank storey: corner and mid posts, sill and head beams, and braces on the ends.
const FRAME: Xf[] = [
  ...[-1, 1].flatMap((sx) => [-1, 1].map((sz): Xf => ({ p: [sx * UW, MID, HZ + sz * UD], s: [0.17, EAVE - FLOOR2, 0.17] }))),
  ...[-0.55, 0.55].flatMap((x): Xf[] => [
    { p: [x, MID, HZ + UD + 0.02], s: [0.13, EAVE - FLOOR2, 0.1] },
    { p: [x, MID, HZ - UD - 0.02], s: [0.13, EAVE - FLOOR2, 0.1] },
  ]),
  ...[FLOOR2 + 0.06, EAVE - 0.06].flatMap((y): Xf[] => [
    { p: [0, y, HZ + UD + 0.03], s: [UW * 2 + 0.1, 0.15, 0.13] },
    { p: [0, y, HZ - UD - 0.03], s: [UW * 2 + 0.1, 0.15, 0.13] },
    { p: [UW + 0.03, y, HZ], s: [0.13, 0.15, UD * 2 + 0.1] },
    { p: [-UW - 0.03, y, HZ], s: [0.13, 0.15, UD * 2 + 0.1] },
  ]),
  ...[-1, 1].flatMap((sx) =>
    [-1, 1].map((sz): Xf => ({ p: [sx * (UW + 0.02), MID, HZ + sz * 0.68], r: [sz * 0.55, 0, 0], s: [0.08, 0.95, 0.1] })),
  ),
];

const WINDOWS: Win[] = [
  ...[-1.09, 1.09].map((x): Win => ({ p: [x, 1.98, HZ - UD], ry: Math.PI, w: 0.36, h: 0.44 })),
  ...[-1.09, 0, 1.09].map((x): Win => ({ p: [x, 1.98, HZ + UD], w: 0.36, h: 0.44 })),
  { p: [-UW, 1.98, HZ + 0.45], ry: -Math.PI / 2, w: 0.34, h: 0.42 },
];

const DOOR_BANDS: Xf[] = [0.32, 0.74].map((y) => ({ p: [0, PLINTH + y, FRONT + 0.1] }));

// Chimney on the -x gable: footing, stack and cap. It overhangs the plinth, so it stands on the grass.
const CHIMNEY: V3 = [-(HW + 0.27), 0, HZ - 0.4];
const CHIMNEY_TOP = 4.15;
const CHIMNEY_COURSES: Xf[] = [
  { p: [CHIMNEY[0], 0.4, CHIMNEY[2]], s: [0.66, 0.8, 0.66] },
  { p: [CHIMNEY[0], CHIMNEY_TOP, CHIMNEY[2]], s: [0.68, 0.16, 0.68] },
];

// A hoist beam out of the +x gable, a pulley, and a crate hanging on its rope.
const HOIST_Y = EAVE + 0.72;
const HOIST_X = UW + 0.55;
const CRATE_Y = 1.4;
const CRATE_S = 0.7;

// Planks stacked by the back wall.
const LUMBER: Xf[] = [
  ...[-1.5, -1.68, -1.86].map((z): Xf => ({ p: [0.78, 0.065, z] })),
  ...[-1.59, -1.77].map((z): Xf => ({ p: [0.74, 0.195, z], r: [0, 0.04, 0] })),
];

let gearGeo: THREE.ExtrudeGeometry | null = null;

/** A unit eight-toothed cog with a round hole, facing +Z (cached). */
function gear() {
  if (!gearGeo) {
    const s = new THREE.Shape();
    const steps = 8 * 4;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const r = i % 4 === 1 || i % 4 === 2 ? 1 : 0.76;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.3, 0, Math.PI * 2, true);
    s.holes.push(hole);
    gearGeo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 12 });
    gearGeo.translate(0, 0, -0.1);
  }
  return gearGeo;
}

/** The workshop's sign: a gold cog on a plank board, front and back. */
const SIGN_BOARDS: Xf[] = [1, -1].map((sz) => ({ p: [0, MID + 0.02, HZ + sz * (UD + 0.06)] }));
const SIGN_GEARS: Xf[] = [1, -1].map((sz) => ({ p: [0, MID + 0.02, HZ + sz * (UD + 0.11)], r: [0, 0, Math.PI / 8], s: [0.2, 0.2, 0.2] }));

/**
 * Project Workshop: a stone-and-timber maker's hall with tall arched windows,
 * a slate roof, a smoking chimney and a hoist beam lifting a crate. One pennant
 * per project flies along the ridge, coloured in data order.
 */
export function ProjectWorkshop({ def }: { def: BuildingDef }) {
  const phase = phaseOf(def.id);
  const slots = pennantSlots(data.projects.length);
  const poles: Xf[] = slots.map(({ x }) => ({ p: [x, RIDGE + POLE_H / 2, HZ] }));
  const tips: Xf[] = slots.map(({ x }) => ({ p: [x, RIDGE + POLE_H + 0.04, HZ] }));
  return (
    <group>
      <Box size={[3.7, PLINTH, PLINTH_D]} position={[0, PLINTH / 2, PLINTH_Z]} color={C.baseStone} surface="stone" bevel={0.08} />

      {/* Stone storey with corner stones and arched windows */}
      <Box size={[HW * 2, FLOOR2 - PLINTH, HD * 2]} position={[0, (FLOOR2 + PLINTH) / 2, HZ]} color={C.wallStone} surface="stone" bevel={0.06} />
      <Many items={QUOINS} color="#f3ecdf" surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>
      <Many items={ARCH_SURROUNDS} color={C.baseStone} surface="stone">
        <ArchGeo w={ARCH_W + 0.16} h={ARCH_H + 0.1} depth={0.12} />
      </Many>
      <Many items={ARCH_GLASS} color={C.glow} emissive={C.glow} surface="plain" shadow={false}>
        <ArchGeo w={ARCH_W} h={ARCH_H} depth={0.04} />
      </Many>
      <Many items={ARCH_BARS} color={C.woodDark} surface="planks" shadow={false}>
        <boxGeometry />
      </Many>

      {/* Jettied plank storey, its timber frame and a slate roof */}
      <Box size={[UW * 2, EAVE - FLOOR2, UD * 2]} position={[0, MID, HZ]} color={C.plank} surface="planks" />
      <Many items={FRAME} color={C.woodDark} surface="planks">
        <BevelGeo args={[1, 1, 1]} r={0.1} />
      </Many>
      <Windows items={WINDOWS} />
      <SlabRoof h={ROOF_H} inner={UD * 2} innerD={UW * 2} color={ROOF} wall={C.plank} wallSurface="planks" t={ROOF_T} position={[0, EAVE, HZ]} rotation={[0, Math.PI / 2, 0]} />

      {/* One pennant per project along the ridge */}
      <Many items={poles} color={C.woodDark} surface="planks" shadow={false}>
        <cylinderGeometry args={[0.035, 0.045, POLE_H, 6]} />
      </Many>
      <Many items={tips} color={C.gold} surface="plain" shadow={false}>
        <sphereGeometry args={[0.065, 10, 8]} />
      </Many>
      {slots.map(({ x, w }, i) => (
        <Flag
          key={i}
          position={[x - 0.03, RIDGE + POLE_H - 0.05 - w * 0.29, HZ]}
          rotation={[0, Math.PI, 0]}
          color={PROJECT_COLORS[i % PROJECT_COLORS.length]}
          w={w}
          h={w * 0.58}
          speed={5.5}
          phase={phase + i * 1.3}
          surface="plain"
        />
      ))}

      {/* Cog signs, front and back */}
      <Many items={SIGN_BOARDS} color={C.plank} surface="planks">
        <BevelGeo args={[0.56, 0.5, 0.07]} r={0.025} />
      </Many>
      <Many items={SIGN_GEARS} color={C.gold} emissive="#8a6420" surface="plain" shadow={false}>
        <primitive object={gear()} attach="geometry" />
      </Many>

      {/* Double door under an arch, with lanterns */}
      <Arch w={1.22} h={1.3} depth={0.14} position={[0, PLINTH, FRONT]} color={C.baseStone} surface="stone" />
      <Arch w={1.0} h={1.14} depth={0.1} position={[0, PLINTH, FRONT + 0.04]} color={C.wood} surface="planks" />
      <Box size={[0.04, 1.06, 0.03]} position={[0, PLINTH + 0.53, FRONT + 0.1]} color={C.woodDark} surface="plain" shadow={false} />
      <Many items={DOOR_BANDS} color={C.iron} surface="plain" shadow={false}>
        <boxGeometry args={[0.96, 0.06, 0.03]} />
      </Many>
      <Lanterns items={[{ p: [-0.8, PLINTH + 1.0, FRONT + 0.1] }, { p: [0.8, PLINTH + 1.0, FRONT + 0.1] }]} />

      {/* Chimney and smoke, drifting away from the hall */}
      <Box size={[0.55, CHIMNEY_TOP, 0.55]} position={[CHIMNEY[0], CHIMNEY_TOP / 2, CHIMNEY[2]]} color={C.wallStone} surface="stone" bevel={0.05} />
      <Many items={CHIMNEY_COURSES} color={C.baseStone} surface="stone">
        <BevelGeo args={[1, 1, 1]} r={0.08} />
      </Many>
      <group position={[CHIMNEY[0], CHIMNEY_TOP + 0.1, CHIMNEY[2]]} rotation={[0, Math.PI, 0]}>
        <Smoke position={[0, 0, 0]} size={0.28} rise={1.5} phase={phase} color="#d9d4cc" />
      </group>

      {/* Hoist: loading door, beam and brace, pulley, rope and a hanging crate */}
      <Box size={[0.08, 0.72, 0.62]} position={[UW + 0.04, MID, HZ]} color={C.wood} surface="planks" bevel={0.02} />
      <Box size={[0.9, 0.14, 0.14]} position={[UW + 0.2, HOIST_Y, HZ]} color={C.woodDark} surface="planks" bevel={0.03} />
      <Box size={[0.08, 0.6, 0.08]} position={[UW + 0.22, HOIST_Y - 0.3, HZ]} rotation={[0, 0, -0.72]} color={C.woodDark} surface="planks" bevel={0.02} />
      <Cyl rt={0.1} rb={0.1} h={0.07} seg={12} position={[HOIST_X, HOIST_Y - 0.14, HZ]} rotation={[Math.PI / 2, 0, 0]} color={C.iron} surface="plain" />
      <Cyl
        rt={0.015}
        rb={0.015}
        h={HOIST_Y - 0.14 - (CRATE_Y + 0.46 * CRATE_S)}
        seg={5}
        position={[HOIST_X, (HOIST_Y - 0.14 + CRATE_Y + 0.46 * CRATE_S) / 2, HZ]}
        color="#d8c08e"
        surface="plain"
        shadow={false}
      />
      <Crates items={[{ p: [HOIST_X, CRATE_Y, HZ], r: [0, 0.3, 0], s: CRATE_S }]} />

      {/* Supplies: barrels, crates and a lumber stack */}
      <Barrels items={BARRELS} />
      <Crates items={CRATES} />
      <Many items={LUMBER} color={C.plank} surface="planks">
        <BevelGeo args={[1.15, 0.12, 0.16]} r={0.03} />
      </Many>
    </group>
  );
}

const BARRELS: Xf[] = [
  { p: [1.96, 0, 0.62] },
  { p: [2.06, 0, 0.14], s: 0.85 },
];
const CRATES: Xf[] = [
  { p: [1.55, PLINTH, 1.0], r: [0, 0.3, 0], s: 0.8 },
  { p: [1.55, PLINTH + 0.37, 1.0], r: [0, -0.25, 0], s: 0.6 },
  { p: [-1.2, 0, -1.6], r: [0, 0.5, 0], s: 0.75 },
];
