import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BuildingDef } from '../../village';
import { C, toon } from '../materials';
import { Box, Cyl, Many, phaseOf, Windows, type Win, type Xf } from '../parts';

const BZ = -0.4; // booth centre (z); its front is at z = 0.1
const AWNING_TILT = Math.atan2(0.18, 0.4);
const stripes = (odd: boolean): Xf[] =>
  [0, 1, 2, 3, 4, 5]
    .filter((i) => i % 2 === (odd ? 1 : 0))
    .map((i) => ({ p: [-0.66 + i * 0.264, 1.36, 0.31], r: [AWNING_TILT, 0, 0] }));
const STRIPES_RED = stripes(false);
const STRIPES_WHITE = stripes(true);

const BOOTH_POSTS: Xf[] = [0.7, -0.7].flatMap((x): Xf[] => [{ p: [x, 0.77, 0.1] }, { p: [x, 0.77, BZ - 0.5] }]);

const WINDOWS: Win[] = [
  { p: [0, 0.88, 0.1], w: 0.82, h: 0.4 },
  { p: [0, 0.88, BZ - 0.5], ry: Math.PI, w: 0.5, h: 0.36 },
  { p: [0.7, 0.85, BZ], ry: Math.PI / 2, w: 0.3, h: 0.36 },
  { p: [-0.7, 0.85, BZ], ry: -Math.PI / 2, w: 0.3, h: 0.36 },
];

const PARCELS: Xf[] = [
  { p: [0, 0.17, 0], s: [0.38, 0.34, 0.34] },
  { p: [0.03, 0.47, 0.02], r: [0, 0.4, 0], s: [0.28, 0.26, 0.28] },
  { p: [0.34, 0.13, 0.1], r: [0, -0.3, 0], s: [0.26, 0.26, 0.26] },
];

const RADIUS = 2;

/** A folded paper plane circling the post, nose along its direction of travel. */
function PaperPlane({ phase }: { phase: number }) {
  const orbit = useRef<THREE.Group>(null);
  const plane = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    // A flattened 3-sided cone: the tip points +Z (forward) and the keel hangs down.
    const g = new THREE.ConeGeometry(0.42, 1.15, 3);
    g.scale(1, 1, 0.3);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // Clockwise from above, so local +Z is the direction of travel at (RADIUS, 0, 0).
    if (orbit.current) orbit.current.rotation.y = -(t * 0.7 + phase);
    if (plane.current) {
      plane.current.position.y = Math.sin(t * 1.9 + phase) * 0.15;
      plane.current.rotation.x = -Math.cos(t * 1.9 + phase) * 0.15;
    }
  });
  return (
    <group ref={orbit} position={[0, 2.5, 0]}>
      <mesh ref={plane} geometry={geo} position={[RADIUS, 0, 0]} rotation={[0, 0, 0.3]} castShadow material={toon(C.white)} />
    </group>
  );
}

/** Messenger Post: a mail booth with a striped awning, a blue mailbox and a paper plane on patrol. */
export function MessengerPost({ def }: { def: BuildingDef }) {
  return (
    <group>
      {/* Booth, mailbox and parcels, scaled up a touch so they read from the home view (still inside the 1.6 footprint) */}
      <group scale={1.15}>
        <Box size={[1.6, 0.12, 1.3]} position={[0, 0.06, BZ + 0.1]} color={C.stoneDark} />
        <Box size={[1.4, 1.3, 1.0]} position={[0, 0.12 + 0.65, BZ]} color={C.plank} />
        <Many items={BOOTH_POSTS} color={C.woodDark}>
          <boxGeometry args={[0.1, 1.3, 0.1]} />
        </Many>
        <Box size={[1.62, 0.14, 1.22]} position={[0, 1.49, BZ]} color={C.woodDark} />
        <Windows items={WINDOWS} />
        <Box size={[1.0, 0.07, 0.26]} position={[0, 0.64, 0.2]} color={C.wood} />
        <Many items={STRIPES_RED} color={C.roofRed}>
          <boxGeometry args={[0.264, 0.05, 0.46]} />
        </Many>
        <Many items={STRIPES_WHITE} color={C.white}>
          <boxGeometry args={[0.264, 0.05, 0.46]} />
        </Many>

        {/* Sign on the roof: an envelope */}
        <group position={[0, 1.86, BZ + 0.1]}>
          <Box size={[0.9, 0.5, 0.07]} color={C.plank} />
          <Box size={[0.5, 0.32, 0.04]} position={[0, 0, 0.05]} color={C.white} shadow={false} />
          <Box size={[0.3, 0.035, 0.02]} position={[-0.12, 0.05, 0.075]} rotation={[0, 0, -0.55]} color={C.roofRed} shadow={false} />
          <Box size={[0.3, 0.035, 0.02]} position={[0.12, 0.05, 0.075]} rotation={[0, 0, 0.55]} color={C.roofRed} shadow={false} />
          <Box size={[0.06, 0.32, 0.06]} position={[-0.3, -0.38, 0]} color={C.woodDark} />
          <Box size={[0.06, 0.32, 0.06]} position={[0.3, -0.38, 0]} color={C.woodDark} />
        </group>

        {/* Mailbox with its red flag up */}
        <group position={[0.85, 0, 0.62]} rotation={[0, -0.3, 0]}>
          <Cyl rt={0.05} rb={0.06} h={0.9} seg={6} position={[0, 0.45, 0]} color={C.woodDark} />
          <Box size={[0.34, 0.3, 0.52]} position={[0, 1.05, 0]} color={C.roofBlue} />
          <Cyl rt={0.17} rb={0.17} h={0.52} seg={12} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]} color={C.roofBlue} />
          <Box size={[0.2, 0.04, 0.02]} position={[0, 1.12, 0.27]} color={C.woodDark} shadow={false} />
          <Box size={[0.03, 0.34, 0.04]} position={[0.19, 1.25, -0.08]} color={C.iron} shadow={false} />
          <Box size={[0.025, 0.13, 0.18]} position={[0.19, 1.36, 0.0]} color={C.roofRed} />
        </group>

        {/* Parcels waiting to go */}
        <group position={[-0.95, 0, 0.5]} rotation={[0, 0.3, 0]}>
          <Many items={PARCELS} color="#c9955c">
            <boxGeometry />
          </Many>
        </group>
      </group>

      <PaperPlane phase={phaseOf(def.id)} />
    </group>
  );
}
