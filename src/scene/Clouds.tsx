import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, rng, toon } from './materials';

const WRAP = 40;

// Lanes sit behind the home view (z ≤ 5), so drifting clouds never hide the
// island from the default camera but still sweep shadows across its back half.
const LANES: Array<{ z: number; y: number }> = [
  { z: -24, y: 15 },
  { z: -17, y: 17 },
  { z: -10, y: 14.5 },
  { z: -4, y: 16 },
  { z: 1, y: 17.5 },
  { z: 5, y: 18 },
];

interface Cluster {
  x: number;
  y: number;
  z: number;
  speed: number;
  puffs: Array<{ p: [number, number, number]; r: number }>;
}

/** Six drifting clusters of puffy low-poly spheres that cast moving shadows. */
export function Clouds() {
  const clusters = useMemo<Cluster[]>(() => {
    const rand = rng(91);
    return LANES.map(({ z, y }) => {
      const n = 4 + Math.floor(rand() * 3);
      return {
        x: -WRAP + rand() * WRAP * 2,
        y,
        z,
        speed: 0.5 + rand() * 0.5,
        puffs: Array.from({ length: n }, (_, i) => ({
          p: [(i - (n - 1) / 2) * 1.5 + rand() * 0.4, rand() * 0.5, (rand() - 0.5) * 1.4] as [number, number, number],
          r: 1.1 + rand() * 0.9,
        })),
      };
    });
  }, []);
  const refs = useRef<Array<THREE.Group | null>>([]);
  useFrame((_, dt) => {
    clusters.forEach((c, i) => {
      c.x += c.speed * Math.min(dt, 0.1);
      if (c.x > WRAP) c.x = -WRAP;
      refs.current[i]?.position.setX(c.x);
    });
  });
  return (
    <group>
      {clusters.map((c, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)} position={[c.x, c.y, c.z]}>
          {c.puffs.map((p, j) => (
            <mesh key={j} position={p.p} scale={[p.r, p.r * 0.72, p.r]} material={toon(C.white)} castShadow>
              <icosahedronGeometry args={[1, 1]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
