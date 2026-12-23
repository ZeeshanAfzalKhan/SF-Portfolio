import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ANIMATED, Barrels, BevelGeo, Box, ConeRoof, Crates, Cyl, Lanterns, Many, StaticBatch, Windows, type V3, type Xf } from './parts';
import { C, painted } from './materials';
import { DOCK_ANGLE, onIsland, polar, WINDMILL } from '../layout';

const deg = (d: number) => (d * Math.PI) / 180;
/** The dock starts just inside the point where its direction meets the grass edge. */
const DOCK_START = (() => {
  let r = 10;
  while (onIsland(...polar(r, DOCK_ANGLE))) r += 0.02;
  return r - 0.2;
})();
const DOCK_LEN = 6.4;
const plank = (i: number): Xf => ({ p: [0, 0.05, 0.26 + i * 0.52], r: [0, ((i % 3) - 1) * 0.02, 0] });
const PLANK_COUNT = Math.floor(DOCK_LEN / 0.52);
const PLANKS = Array.from({ length: PLANK_COUNT }, (_, i) => plank(i));
// Two tones of board, alternating.
const PLANK_TONES = Array.from({ length: PLANK_COUNT }, (_, i) => (i % 2 ? C.plank : '#b47b47'));
const RAILS: Xf[] = [-0.6, 0.6].map((x) => ({ p: [x, -0.06, DOCK_LEN / 2] }));
const PILES: Xf[] = [1.7, 3.5, 5.2, DOCK_LEN - 0.15].flatMap((z) => [-0.72, 0.72].map((x): Xf => ({ p: [x, -0.45, z] })));

// The tower tapers from r1.1 at y0.3 to r0.75 at y3.3; windows sit on its face.
const towerR = (y: number) => 1.1 - ((y - 0.3) / 3) * 0.35;
const WINDMILL_WINDOWS = [
  { p: [0, 2.25, towerR(2.25)] as V3, w: 0.3, h: 0.38 },
  { p: [0, 1.6, -towerR(1.6)] as V3, ry: Math.PI, w: 0.28, h: 0.34 },
];

// The four sails, each a spar, a cloth panel and three slats, turned about the hub (local z).
const turned = (angle: number, [x, y, z]: V3): Xf => ({
  p: [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z],
  r: [0, 0, angle],
});
const SAIL_ANGLES = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2);
const SPARS = SAIL_ANGLES.map((a) => turned(a, [0, 1.3, 0]));
const SAILS = SAIL_ANGLES.map((a) => turned(a, [0.38, 1.5, 0.02]));
const SLATS = SAIL_ANGLES.flatMap((a) => [0.9, 1.5, 2.1].map((y) => turned(a, [0.38, y, 0.05])));
// Pale stones round the windmill's door.
const DOOR_STONES: Xf[] = [0, 1, 2].flatMap((i) =>
  [-1, 1].map((sx): Xf => ({ p: [sx * 0.36, 0.48 + i * 0.3, 0], s: i % 2 ? [0.16, 0.27, 0.16] : [0.21, 0.27, 0.18] })),
);

function Windmill() {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z -= dt * 0.9;
  });
  return (
    // Faces between "outward" and the camera's home corner so the sails read clearly.
    <group position={[WINDMILL[0], 0, WINDMILL[1]]} rotation={[0, deg(20), 0]}>
      <Cyl rt={1.25} rb={1.35} h={0.34} seg={10} position={[0, 0.17, 0]} color={C.baseStone} surface="stone" />
      <Cyl rt={0.75} rb={1.1} h={3} seg={14} position={[0, 1.8, 0]} color={C.plaster} surface="plaster" />
      <Cyl rt={1.08} rb={1.14} h={0.5} seg={14} position={[0, 0.58, 0]} color={C.wallStone} surface="stone" />
      <Cyl rt={0.84} rb={0.86} h={0.24} seg={14} position={[0, 3.05, 0]} color={C.wood} surface="planks" />
      {/* Door set into the stone footing, under a little shingled hood */}
      <group position={[0, 0, 1.1]}>
        <Box size={[0.52, 0.9, 0.12]} position={[0, 0.78, 0.02]} color={C.wood} surface="planks" />
        <Many items={DOOR_STONES} color="#f3ecdf" surface="stone">
          <BevelGeo args={[1, 1, 1]} r={0.08} />
        </Many>
        <Box size={[0.9, 0.1, 0.36]} position={[0, 1.34, 0.08]} rotation={[0.35, 0, 0]} color={C.roofRed} surface="shingles" bevel={0.03} />
      </group>
      <Windows items={WINDMILL_WINDOWS} />
      <ConeRoof r={1.08} h={1.35} seg={14} position={[0, 3.16, 0]} color={C.roofRed} />
      <Cyl rt={0.18} rb={0.18} h={0.6} position={[0, 3.25, 0.85]} rotation={[Math.PI / 2, 0, 0]} color={C.woodDark} surface="planks" />
      <Box size={[0.17, 0.17, 0.17]} position={[0, 4.6, 0]} rotation={[Math.PI / 4, 0, Math.PI / 4]} color={C.gold} surface="plain" />
      <group ref={blades} position={[0, 3.25, 1.18]} userData={ANIMATED}>
        <Many items={SPARS} color={C.woodDark} surface="planks">
          <BevelGeo args={[0.14, 2.5, 0.1]} r={0.03} />
        </Many>
        <Many items={SAILS} color="#f7eedb" surface="plain">
          <boxGeometry args={[0.64, 1.85, 0.04]} />
        </Many>
        <Many items={SLATS} color={C.woodDark} surface="planks" shadow={false}>
          <boxGeometry args={[0.72, 0.06, 0.07]} />
        </Many>
        <Cyl rt={0.24} rb={0.24} h={0.18} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} color={C.roofRed} surface="plain" />
        <Cyl rt={0.1} rb={0.1} h={0.08} position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} color={C.gold} surface="plain" />
      </group>
    </group>
  );
}

function useBoatGeometry() {
  return useMemo(() => {
    // Top-view outline: square stern at -y, pointed bow at +y.
    const outline = (k: number) => {
      const s = new THREE.Shape();
      s.moveTo(-0.45 * k, -0.85 * k);
      s.lineTo(0.45 * k, -0.85 * k);
      s.quadraticCurveTo(0.55 * k, 0.35 * k, 0, 1.0 * k);
      s.quadraticCurveTo(-0.55 * k, 0.35 * k, -0.45 * k, -0.85 * k);
      return s;
    };
    // Lay the outline flat: shape +y becomes +z (the bow), extrusion depth points down.
    const flat = <T extends THREE.BufferGeometry>(g: T) => g.rotateX(Math.PI / 2);
    const hull = flat(
      new THREE.ExtrudeGeometry(outline(1), { depth: 0.38, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 6 }),
    ).translate(0, 0.38, 0);
    const inner = flat(new THREE.ShapeGeometry(outline(0.82), 6));
    const sail = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 1.25), new THREE.Vector2(0.8, 0)]));
    return { hull, inner, sail };
  }, []);
}

function Boat({ position, rotationY }: { position: V3; rotationY: number }) {
  const ref = useRef<THREE.Group>(null);
  const { hull, inner, sail } = useBoatGeometry();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!ref.current) return;
    ref.current.position.y = Math.sin(t * 1.4) * 0.07;
    ref.current.rotation.z = Math.sin(t * 1.1) * 0.06;
    ref.current.rotation.x = Math.sin(t * 0.9 + 1) * 0.04;
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={ref} userData={ANIMATED}>
        <mesh geometry={hull} material={painted('planks', C.roofRed)} castShadow receiveShadow />
        <mesh geometry={inner} material={painted('planks', C.woodDark, undefined, true)} position={[0, 0.36, 0]} receiveShadow />
        <Box size={[0.9, 0.07, 0.24]} position={[0, 0.4, -0.3]} color={C.plank} surface="planks" bevel={0.02} />
        <Cyl rt={0.045} rb={0.055} h={1.5} seg={8} position={[0, 1.1, 0.25]} color={C.woodDark} surface="planks" />
        <mesh geometry={sail} material={painted('plaster', '#fff6e0', undefined, true)} position={[0.02, 0.45, 0.22]} rotation={[0, -Math.PI / 2, 0]} castShadow />
        <Box size={[0.03, 0.14, 0.24]} position={[0, 1.82, 0.36]} color={C.sfBlue} surface="plain" />
      </group>
    </group>
  );
}

function Dock() {
  const [x, z] = polar(DOCK_START, DOCK_ANGLE);
  return (
    // Local +Z points out to sea.
    <group position={[x, 0, z]} rotation={[0, deg(DOCK_ANGLE), 0]}>
      <Many items={PLANKS} colors={PLANK_TONES} color={C.white} surface="planks">
        <BevelGeo args={[1.5, 0.12, 0.46]} r={0.035} />
      </Many>
      <Many items={RAILS} color={C.woodDark} surface="planks" shadow={false}>
        <boxGeometry args={[0.16, 0.16, DOCK_LEN]} />
      </Many>
      <Many items={PILES} color={C.woodDark} surface="planks">
        <cylinderGeometry args={[0.12, 0.12, 1.5, 8]} />
      </Many>
      <Barrels items={[{ p: [0.42, 0.11, 4.7] }]} />
      <Crates items={[{ p: [-0.4, 0.11, 4.2], r: [0, 0.3, 0] }, { p: [-0.42, 0.57, 4.22], r: [0, -0.2, 0], s: 0.7 }]} />
      <Cyl rt={0.045} rb={0.055} h={1.2} seg={6} position={[0.66, 0.7, DOCK_LEN - 0.2]} color={C.woodDark} surface="planks" />
      <Lanterns items={[{ p: [0.66, 1.4, DOCK_LEN - 0.2] }]} />
      {/* Angled off the dock axis so the sail reads from the home corner, not edge-on. */}
      <Boat position={[-2, -0.62, DOCK_LEN - 1.4]} rotationY={-0.6} />
    </group>
  );
}

/** Landmarks round the edge: a turning windmill and a dock with a bobbing boat. */
export function Decor() {
  return (
    <StaticBatch>
      <Windmill />
      <Dock />
    </StaticBatch>
  );
}
