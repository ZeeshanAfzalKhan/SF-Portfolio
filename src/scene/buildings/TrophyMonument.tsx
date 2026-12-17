import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BuildingDef } from '../../village';
import { C, toon } from '../materials';
import { Box, Cyl, Many, phaseOf, Spin, type Xf } from '../parts';

const CAP = 2.75; // top of the pillar's capital
const SHINE = '#8a6420'; // warm emissive lift so the gold reads as polished

// Cup profile (radius, height): foot, stem, knot and a flared bowl with a lip.
const PROFILE: Array<[number, number]> = [
  [0, 0],
  [0.34, 0],
  [0.34, 0.1],
  [0.22, 0.15],
  [0.09, 0.22],
  [0.07, 0.38],
  [0.12, 0.45],
  [0.09, 0.52],
  [0.2, 0.56],
  [0.38, 0.7],
  [0.46, 0.95],
  [0.48, 1.08],
  [0.42, 1.08],
  [0.36, 0.92],
  [0, 0.84],
];

const POST_CAPS: Xf[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz): Xf => ({ p: [sx * 0.74, 0.68, sz * 0.74] })));

function useTrophyGeometry() {
  const geo = useMemo(() => {
    const cup = new THREE.LatheGeometry(
      PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
      18,
    );
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.085 : 0.2;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    star.closePath();
    const starGeo = new THREE.ExtrudeGeometry(star, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
    starGeo.center();
    return { cup, star: starGeo };
  }, []);
  useEffect(
    () => () => {
      geo.cup.dispose();
      geo.star.dispose();
    },
    [geo],
  );
  return geo;
}

/** Three gold stars circling the trophy, each also turning on its own axis. */
function Stars({ geo, phase }: { geo: THREE.BufferGeometry; phase: number }) {
  const orbit = useRef<THREE.Group>(null);
  const stars = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (orbit.current) orbit.current.rotation.y = t * 0.8;
    stars.current.forEach((s, i) => {
      if (!s) return;
      s.rotation.y = t * 2.4 + i;
      s.position.y = Math.sin(t * 1.6 + i * 2.1) * 0.12;
    });
  });
  return (
    <group ref={orbit} position={[0, CAP + 0.85, 0]}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <group key={i} position={[Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95]}>
            <mesh ref={(m) => (stars.current[i] = m)} geometry={geo} castShadow material={toon(C.gold, SHINE)} />
          </group>
        );
      })}
    </group>
  );
}

/** Trophy Monument: stepped plinths, a marble pillar and a slowly turning gold cup with orbiting stars. */
export function TrophyMonument({ def }: { def: BuildingDef }) {
  const { cup, star } = useTrophyGeometry();
  const gold = toon(C.gold, SHINE);
  return (
    <group>
      {/* Plinths */}
      <Box size={[2.2, 0.3, 2.2]} position={[0, 0.15, 0]} color={C.stoneDark} />
      <Box size={[1.7, 0.3, 1.7]} position={[0, 0.45, 0]} color={C.stone} />
      <Box size={[1.25, 0.3, 1.25]} position={[0, 0.75, 0]} color={C.marble} />
      <Many items={POST_CAPS} color={C.gold}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </Many>

      {/* Pillar */}
      <Cyl rt={0.5} rb={0.52} h={0.15} seg={12} position={[0, 0.975, 0]} color={C.marble} />
      <Cyl rt={0.34} rb={0.4} h={1.42} seg={12} position={[0, 1.05 + 0.71, 0]} color={C.marble} />
      <Cyl rt={0.4} rb={0.4} h={0.14} seg={12} position={[0, 2.42, 0]} color={C.sfBlue} />
      <Box size={[0.95, 0.24, 0.95]} position={[0, CAP - 0.12, 0]} color={C.marble} />
      <Box size={[0.32, 0.24, 0.04]} position={[0, 1.55, 0.385]} rotation={[-0.04, 0, 0]} color={C.gold} shadow={false} />

      {/* Trophy */}
      <Spin speed={0.5}>
        <group position={[0, CAP, 0]}>
          <Box size={[0.56, 0.18, 0.56]} position={[0, 0.09, 0]} color={C.woodDark} />
          <group position={[0, 0.18, 0]}>
            <mesh geometry={cup} castShadow receiveShadow material={gold} />
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * 0.42, 0.84, 0]} rotation={[0, 0, -sx * (Math.PI / 2)]} castShadow material={gold}>
                <torusGeometry args={[0.2, 0.05, 6, 12, Math.PI]} />
              </mesh>
            ))}
          </group>
        </group>
      </Spin>
      <Stars geo={star} phase={phaseOf(def.id)} />
    </group>
  );
}
