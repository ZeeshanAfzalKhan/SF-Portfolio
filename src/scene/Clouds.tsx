import { useEffect, useMemo, useRef } from 'react';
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
  const puffCount = useMemo(() => clusters.reduce((n, c) => n + c.puffs.length, 0), [clusters]);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  useEffect(() => () => geo.dispose(), [geo]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const size = useMemo(() => new THREE.Vector3(), []);
  const turn = useMemo(() => new THREE.Quaternion(), []);
  useFrame((_, dt) => {
    const puffs = mesh.current;
    if (!puffs) return;
    let k = 0;
    for (const c of clusters) {
      c.x += c.speed * Math.min(dt, 0.1);
      if (c.x > WRAP) c.x = -WRAP;
      for (const p of c.puffs) {
        puffs.setMatrixAt(k++, m.compose(pos.set(c.x + p.p[0], c.y + p.p[1], c.z + p.p[2]), turn, size.set(p.r, p.r * 0.72, p.r)));
      }
    }
    puffs.instanceMatrix.needsUpdate = true;
  });
  // Every puff is one instance of one mesh: one draw call (and one shadow caster) for the whole sky.
  // The clouds drift, so the mesh is never culled against a stale bounding sphere.
  return <instancedMesh ref={mesh} args={[geo, toon(C.white), puffCount]} castShadow frustumCulled={false} raycast={() => null} />;
}
