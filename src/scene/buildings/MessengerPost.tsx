import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BuildingDef } from '../../village';
import { C, painted } from '../materials';
import { ANIMATED, BevelGeo, Box, Crates, Cyl, Lanterns, Many, phaseOf, SlabRoof, Windows, type Win, type Xf } from '../parts';

const BZ = -0.4; // booth centre (z); its front is at z = 0.1
const AWNING_TILT = Math.atan2(0.18, 0.4);
const stripes = (odd: boolean): Xf[] =>
  [0, 1, 2, 3, 4, 5]
    .filter((i) => i % 2 === (odd ? 1 : 0))
    .map((i) => ({ p: [-0.66 + i * 0.264, 1.36, 0.33], r: [AWNING_TILT, 0, 0] }));
const STRIPES_RED = stripes(false);
const STRIPES_WHITE = stripes(true);

const BOOTH_POSTS: Xf[] = [0.7, -0.7].flatMap((x): Xf[] => [{ p: [x, 0.81, 0.1] }, { p: [x, 0.81, BZ - 0.5] }]);

const WINDOWS: Win[] = [
  { p: [0, 0.88, 0.1], w: 0.82, h: 0.4 },
  { p: [0, 0.88, BZ - 0.5], ry: Math.PI, w: 0.5, h: 0.36 },
  { p: [0.7, 0.85, BZ], ry: Math.PI / 2, w: 0.3, h: 0.36 },
  { p: [-0.7, 0.85, BZ], ry: -Math.PI / 2, w: 0.3, h: 0.36 },
];

const PARCELS: Xf[] = [
  { p: [-0.95, 0, 0.5], r: [0, 0.3, 0], s: 0.78 },
  { p: [-0.93, 0.36, 0.5], r: [0, 0.7, 0], s: 0.58 },
  { p: [-0.62, 0, 0.66], r: [0, 0.1, 0], s: 0.55 },
];

const ENVELOPE_FLAP: Xf[] = [-1, 1].map((sx) => ({ p: [sx * 0.12, 0.05, 0.075], r: [0, 0, sx * 0.55] }));
const SIGN_POSTS: Xf[] = [-0.3, 0.3].map((x) => ({ p: [x, -0.38, 0] }));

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
    <group ref={orbit} position={[0, 2.5, 0]} userData={ANIMATED}>
      <mesh ref={plane} geometry={geo} position={[RADIUS, 0, 0]} rotation={[0, 0, 0.3]} castShadow material={painted('plain', C.white)} />
    </group>
  );
}

/** Messenger Post: a chunky mail booth with a shingled roof, a striped awning, a blue mailbox and a paper plane on patrol. */
export function MessengerPost({ def }: { def: BuildingDef }) {
  return (
    <group>
      {/* Booth, mailbox and parcels, scaled up a touch so they read from the home view (still inside the 1.6 footprint) */}
      <group scale={1.15}>
        <Box size={[1.66, 0.16, 1.36]} position={[0, 0.08, BZ + 0.1]} color={C.baseStone} surface="stone" bevel={0.05} />
        <Box size={[1.4, 1.3, 1.0]} position={[0, 0.16 + 0.65, BZ]} color={C.plank} surface="planks" />
        <Many items={BOOTH_POSTS} color={C.woodDark} surface="planks">
          <BevelGeo args={[0.13, 1.3, 0.13]} r={0.03} />
        </Many>
        <Box size={[1.52, 0.14, 1.12]} position={[0, 1.49, BZ]} color={C.woodDark} surface="planks" bevel={0.03} />
        <SlabRoof h={0.6} inner={1.0} innerD={1.4} color={C.roofBlue} wall={C.plank} wallSurface="planks" t={0.16} position={[0, 1.56, BZ]} rotation={[0, Math.PI / 2, 0]} />
        <Windows items={WINDOWS} />
        <Box size={[1.04, 0.08, 0.28]} position={[0, 0.66, 0.2]} color={C.wood} surface="planks" bevel={0.02} />
        <Many items={STRIPES_RED} color={C.roofRed} surface="planks">
          <BevelGeo args={[0.264, 0.06, 0.48]} r={0.02} />
        </Many>
        <Many items={STRIPES_WHITE} color={C.white} surface="planks">
          <BevelGeo args={[0.264, 0.06, 0.48]} r={0.02} />
        </Many>

        {/* Sign on the ridge: an envelope */}
        <group position={[0, 2.5, BZ + 0.02]}>
          <Box size={[0.9, 0.5, 0.08]} color={C.plank} surface="planks" bevel={0.03} />
          <Box size={[0.5, 0.32, 0.04]} position={[0, 0, 0.05]} color={C.white} surface="plain" shadow={false} />
          <Many items={ENVELOPE_FLAP} color={C.roofRed} surface="plain" shadow={false}>
            <boxGeometry args={[0.3, 0.035, 0.02]} />
          </Many>
          <Many items={SIGN_POSTS} color={C.woodDark} surface="planks">
            <boxGeometry args={[0.06, 0.3, 0.06]} />
          </Many>
        </group>

        {/* Mailbox with its red flag up */}
        <group position={[0.85, 0, 0.62]} rotation={[0, -0.3, 0]}>
          <Cyl rt={0.055} rb={0.065} h={0.9} seg={8} position={[0, 0.45, 0]} color={C.woodDark} surface="planks" />
          <Box size={[0.36, 0.3, 0.52]} position={[0, 1.05, 0]} color={C.roofBlue} surface="plain" bevel={0.03} />
          <Cyl rt={0.18} rb={0.18} h={0.52} seg={14} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]} color={C.roofBlue} surface="plain" />
          <Box size={[0.2, 0.04, 0.02]} position={[0, 1.12, 0.27]} color={C.gold} surface="plain" shadow={false} />
          <Box size={[0.03, 0.34, 0.04]} position={[0.2, 1.25, -0.08]} color={C.iron} surface="plain" shadow={false} />
          <Box size={[0.03, 0.13, 0.18]} position={[0.2, 1.36, 0.0]} color={C.roofRed} surface="plain" />
        </group>

        {/* Parcels waiting to go, and a lantern by the counter */}
        <Crates items={PARCELS} color="#c9955c" />
        <Lanterns items={[{ p: [-0.62, 1.2, 0.18] }]} />
      </group>

      <PaperPlane phase={phaseOf(def.id)} />
    </group>
  );
}
