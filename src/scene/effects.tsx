import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, rng, toon, toonUnique } from './materials';
import type { V3 } from './parts';

const dummy = new THREE.Object3D();

/**
 * Cartoon smoke: puffs rise, drift downwind, swell and then shrink away.
 * Shrinking instead of fading keeps it to one opaque instanced draw call.
 */
export function Smoke({
  position,
  count = 6,
  size = 0.32,
  rise = 1.8,
  life = 3.2,
  phase = 0,
  color = '#eeeae4',
}: {
  position: V3;
  count?: number;
  size?: number;
  rise?: number;
  life?: number;
  phase?: number;
  color?: string;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const base = clock.elapsedTime / life + phase;
    for (let i = 0; i < count; i++) {
      const t = (base + i / count) % 1;
      const grow = Math.min(1, t / 0.15) * Math.min(1, (1 - t) / 0.35);
      dummy.position.set(t * 0.7 + Math.sin(t * 7 + i) * 0.07, t * rise, Math.cos(t * 5 + i * 2) * 0.06);
      dummy.rotation.set(t * 2 + i, t * 3, 0);
      dummy.scale.setScalar(size * (0.45 + t) * grow);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} position={position} frustumCulled={false} material={toon(color)}>
      <icosahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

/** Glowing sparks that float up from a forge fire, wobble and burn out. */
export function Embers({
  position,
  count = 9,
  rise = 1.6,
  life = 1.7,
  spread = 0.25,
  phase = 0,
}: {
  position: V3;
  count?: number;
  rise?: number;
  life?: number;
  spread?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  // Each spark gets its own fixed angle and speed so the stream looks random but repeats exactly.
  const sparks = useMemo(() => {
    const rand = rng(4711);
    return Array.from({ length: count }, () => ({ a: rand() * Math.PI * 2, k: 0.7 + rand() * 0.6, o: rand() }));
  }, [count]);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    sparks.forEach((s, i) => {
      const t = (clock.elapsedTime / (life * s.k) + s.o + phase) % 1;
      const r = spread * (0.3 + t);
      dummy.position.set(Math.cos(s.a + t * 4) * r, t * rise * s.k, Math.sin(s.a + t * 4) * r);
      dummy.rotation.set(t * 9, t * 7, 0);
      dummy.scale.setScalar(0.07 * (1 - t) * Math.min(1, t / 0.1));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} position={position} frustumCulled={false} material={toon(C.ember, C.ember)}>
      <octahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

/**
 * Runs a one-shot effect each time `trigger` changes to a new non-zero value
 * (the value it mounts with does not fire). Renders nothing while idle.
 */
function useBurst(trigger: number) {
  const [burst, setBurst] = useState(0);
  const last = useRef(trigger);
  useEffect(() => {
    if (trigger !== last.current && trigger !== 0) setBurst(trigger);
    last.current = trigger;
  }, [trigger]);
  // Only clears the burst that finished, never a newer one that started meanwhile.
  const done = (b: number) => setBurst((cur) => (cur === b ? 0 : cur));
  return [burst, done] as const;
}

const SPARK_COUNT = 14;
const SPARK_LIFE = 0.8;

function SparkBurst({ seed, onDone }: { seed: number; onDone: () => void }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const start = useRef<number | null>(null);
  const material = useMemo(
    () => toonUnique(C.gold, { emissive: new THREE.Color(C.gold), emissiveIntensity: 0.55, transparent: true, depthWrite: false }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  const vel = useMemo(() => {
    const rand = rng(seed * 7919 + 13);
    return Array.from({ length: SPARK_COUNT }, (_, i) => {
      const a = ((i + rand() * 0.6) / SPARK_COUNT) * Math.PI * 2;
      const up = 0.35 + rand() * 0.8;
      const sp = 3 + rand() * 2;
      return new THREE.Vector3(Math.cos(a) * Math.cos(up) * sp, Math.sin(up) * sp, Math.sin(a) * Math.cos(up) * sp);
    });
  }, [seed]);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    if (t >= SPARK_LIFE) {
      onDone();
      return;
    }
    const k = t / SPARK_LIFE;
    vel.forEach((v, i) => {
      dummy.position.set(v.x * t, v.y * t - 4 * t * t, v.z * t);
      dummy.rotation.set(t * 8 + i, t * 6, 0);
      dummy.scale.setScalar(0.13 * (1 - 0.5 * k));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    material.opacity = 1 - k * k;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, SPARK_COUNT]} frustumCulled={false} material={material}>
      <octahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

/**
 * A burst of 14 gold octahedrons that fly out and fade over 0.8 s, each time
 * `trigger` changes to a new non-zero value. `position` is the burst's origin.
 */
export function Sparkles({ trigger, position = [0, 1, 0] }: { trigger: number; position?: V3 }) {
  const [burst, done] = useBurst(trigger);
  if (!burst) return null;
  return (
    <group position={position}>
      <SparkBurst key={burst} seed={burst} onDone={() => done(burst)} />
    </group>
  );
}

const DUST_LIFE = 0.7;

function DustBurst({ radius, onDone }: { radius: number; onDone: () => void }) {
  const ref = useRef<THREE.Mesh>(null);
  const start = useRef<number | null>(null);
  const material = useMemo(() => toonUnique('#f4e7c6', { transparent: true, depthWrite: false }), []);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const k = (clock.elapsedTime - start.current) / DUST_LIFE;
    if (k >= 1) {
      onDone();
      return;
    }
    const ease = 1 - (1 - k) * (1 - k);
    mesh.scale.setScalar(radius * (0.8 + 0.8 * ease));
    material.opacity = 0.85 * (1 - k);
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} scale={radius * 0.8} material={material}>
      <ringGeometry args={[0.82, 1, 40]} />
    </mesh>
  );
}

/** An expanding, fading ring of dust on the ground, each time `trigger` changes to a new non-zero value. */
export function DustRing({ trigger, radius }: { trigger: number; radius: number }) {
  const [burst, done] = useBurst(trigger);
  if (!burst) return null;
  return <DustBurst key={burst} radius={radius} onDone={() => done(burst)} />;
}
