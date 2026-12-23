import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion } from '../store';
import { painted, rng } from './materials';
import { useIntroTime } from './useIntroTime';
import { POSE_SIZE, WALK_SPEED, createWalker, homesFor, poseChanged, stepWalker, villagerScale, walkerBob, type Walker } from './walker';

const SHIRTS = ['#e0503c', '#2f86d8', '#20b39a', '#f6c443', '#8a5cc7', '#ef8a3a', '#4fae3c', '#e86a9a'];
const TROUSERS = ['#6e4426', '#4a5874', '#5b5f66', '#7a5a3a'];
const SKIN = ['#f3cfa8', '#e5b48a', '#c98f62', '#a8704a', '#7c4f33'];
const HAT_COLORS = ['#e9cf7a', '#a86d3f', '#34529e', '#e0503c'];
const HAIR = ['#3b2618', '#6e4426', '#c9893c', '#1f1a17', '#e2c07a'];

type Look = { shirt: string; trousers: string; skin: string; hat: 'hair' | 'straw' | 'cap'; hatColor: string; hair: string };

/** A villager's seeded clothes, skin and hat: about two in three wear a hat, the rest show their hair. */
function looks(count: number, seed: number): Look[] {
  const rand = rng(seed);
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  return Array.from({ length: count }, (_, i) => ({
    shirt: SHIRTS[(i * 3 + Math.floor(rand() * 2)) % SHIRTS.length],
    trousers: pick(TROUSERS),
    skin: pick(SKIN),
    hat: (['straw', 'cap', 'hair'] as const)[Math.floor(rand() * 3)],
    hatColor: pick(HAT_COLORS),
    hair: pick(HAIR),
  }));
}

const part = (p: [number, number, number], s: [number, number, number] = [1, 1, 1], rz = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)),
    new THREE.Vector3(...s),
  );

/**
 * The body parts, each one instanced mesh for every villager. A villager stands
 * on its origin facing +z, about 0.9 tall: stubby legs, a round body with little
 * arms, a big head with a nose (so you can see which way it faces), and a hat.
 */
const PARTS: Array<{
  geo: THREE.BufferGeometry;
  at: THREE.Matrix4[];
  color: (l: Look) => string;
  /** Some parts only some villagers have. */
  has?: (l: Look) => boolean;
  shadow?: boolean;
}> = [
  { geo: new THREE.CylinderGeometry(0.15, 0.13, 0.2, 10), at: [part([0, 0.1, 0])], color: (l) => l.trousers, shadow: true },
  { geo: new THREE.CapsuleGeometry(0.19, 0.14, 4, 12), at: [part([0, 0.36, 0])], color: (l) => l.shirt, shadow: true },
  {
    geo: new THREE.CapsuleGeometry(0.06, 0.16, 3, 8),
    at: [part([0.215, 0.36, 0], [1, 1, 1], 0.25), part([-0.215, 0.36, 0], [1, 1, 1], -0.25)],
    color: (l) => l.shirt,
  },
  { geo: new THREE.SphereGeometry(0.155, 16, 12), at: [part([0, 0.74, 0])], color: (l) => l.skin, shadow: true },
  { geo: new THREE.SphereGeometry(0.04, 8, 6), at: [part([0, 0.72, 0.15])], color: (l) => l.skin },
  // Straw hat: a wide brim and a low crown.
  {
    geo: new THREE.CylinderGeometry(0.25, 0.25, 0.03, 16),
    at: [part([0, 0.8, 0])],
    color: (l) => l.hatColor,
    has: (l) => l.hat === 'straw',
    shadow: true,
  },
  {
    geo: new THREE.CylinderGeometry(0.12, 0.14, 0.11, 14),
    at: [part([0, 0.86, 0])],
    color: (l) => l.hatColor,
    has: (l) => l.hat === 'straw',
  },
  // Knitted cap (with a bobble) or hair: a squashed dome over the top of the head.
  {
    geo: new THREE.SphereGeometry(0.165, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    at: [part([0, 0.76, 0], [1, 0.8, 1])],
    color: (l) => (l.hat === 'hair' ? l.hair : l.hatColor),
    has: (l) => l.hat !== 'straw',
  },
  { geo: new THREE.SphereGeometry(0.045, 8, 6), at: [part([0, 0.9, 0])], color: (l) => l.hatColor, has: (l) => l.hat === 'cap' },
];

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * Villagers who wander between the buildings' doors along the invisible lanes and
 * the walk round the Keep, pausing 1-3 s at each door. They pop in once the last
 * building has landed. With reduced motion they stand still at their doors.
 * One instanced mesh per body part, and none of it takes pointer events, so
 * clicks fall through to the buildings.
 */
export function Villagers({ count = 6 }: { count?: number }) {
  const intro = useIntroTime();
  const reduced = useMemo(prefersReducedMotion, []);
  const look = useMemo(() => looks(count, 91), [count]);
  const walkers = useMemo<Walker[]>(() => {
    const rand = rng(92);
    return homesFor(count, rand).map((home, i) => createWalker(home, 0.12 + 0.18 * rand(), 0.4 + i * 0.5 + rand()));
  }, [count]);
  const rand = useMemo(() => rng(93), []);
  const meshes = useRef<Array<THREE.InstancedMesh | null>>([]);
  const material = useMemo(() => painted('plain', '#ffffff'), []);

  useLayoutEffect(() => {
    PARTS.forEach((p, k) => {
      const mesh = meshes.current[k];
      if (!mesh) return;
      const c = new THREE.Color();
      look.forEach((l, i) => p.at.forEach((_, j) => mesh.setColorAt(i * p.at.length + j, c.set(p.color(l)))));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [look]);

  const body = useMemo(() => new THREE.Matrix4(), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const size = useMemo(() => new THREE.Vector3(), []);

  // The doors villagers stand at or are heading for, and each one's last drawn pose: reused every frame.
  const held = useMemo(() => walkers.map((w) => w.at), [walkers]);
  const last = useMemo(() => new Float32Array(count * POSE_SIZE).fill(NaN), [count]);

  useFrame((_, dt) => {
    // A villager's own entry is its current door, which it never picks anyway.
    walkers.forEach((o, i) => (held[i] = o.to ?? o.at));
    let moved = false;
    walkers.forEach((w, i) => {
      const s = villagerScale(intro.current, i, reduced);
      if (s > 0 && !reduced) {
        stepWalker(w, dt, rand, held);
        held[i] = w.to ?? w.at;
      }
      const bob = reduced ? 0 : walkerBob(w);
      // A little side-to-side waddle in step with the bob.
      const sway = reduced || !w.to ? 0 : Math.sin((10 * w.dist) / WALK_SPEED) * 0.07;
      // Nobody moved (paused at a door, standing still under reduced motion, not popped in yet): nothing to upload.
      if (!poseChanged(last, i, w.x, w.z, w.heading, sway, bob, s)) return;
      moved = true;
      body.compose(pos.set(w.x, bob, w.z), q.setFromEuler(e.set(0, w.heading, sway, 'YXZ')), size.setScalar(s));
      PARTS.forEach((p, k) => {
        const mesh = meshes.current[k];
        if (!mesh) return;
        const on = s > 0 && (!p.has || p.has(look[i]));
        p.at.forEach((local, j) => mesh.setMatrixAt(i * p.at.length + j, on ? m.multiplyMatrices(body, local) : ZERO));
      });
    });
    if (moved) for (const mesh of meshes.current) if (mesh) mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {PARTS.map((p, k) => (
        <instancedMesh
          key={k}
          ref={(el) => {
            meshes.current[k] = el;
          }}
          args={[p.geo, material, count * p.at.length]}
          castShadow={p.shadow}
          receiveShadow
          frustumCulled={false}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
