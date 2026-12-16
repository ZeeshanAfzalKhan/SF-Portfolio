import { ReactNode, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { toon } from './materials';

export type V3 = [number, number, number];

interface Base {
  position?: V3;
  rotation?: V3;
  scale?: V3 | number;
  color: string;
  emissive?: string;
  shadow?: boolean;
  doubleSide?: boolean;
}

function Shell({ position, rotation, scale, color, emissive, shadow = true, doubleSide, children }: Base & { children: ReactNode }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow={shadow} receiveShadow material={toon(color, emissive, doubleSide)}>
      {children}
    </mesh>
  );
}

export const Box = ({ size = [1, 1, 1], ...b }: Base & { size?: V3 }) => (
  <Shell {...b}>
    <boxGeometry args={size} />
  </Shell>
);

export const Cyl = ({ rt = 0.5, rb = 0.5, h = 1, seg = 12, ...b }: Base & { rt?: number; rb?: number; h?: number; seg?: number }) => (
  <Shell {...b}>
    <cylinderGeometry args={[rt, rb, h, seg]} />
  </Shell>
);

export const Cone = ({ r = 0.5, h = 1, seg = 12, ...b }: Base & { r?: number; h?: number; seg?: number }) => (
  <Shell {...b}>
    <coneGeometry args={[r, h, seg]} />
  </Shell>
);

export const Ball = ({ r = 0.5, w = 12, hs = 10, ...b }: Base & { r?: number; w?: number; hs?: number }) => (
  <Shell {...b}>
    <sphereGeometry args={[r, w, hs]} />
  </Shell>
);

export const Dome = ({ r = 1, ...b }: Base & { r?: number }) => (
  <Shell {...b}>
    <sphereGeometry args={[r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
  </Shell>
);

/** Gable roof: triangle w×h, ridge running along local Z for depth d. Base sits at y=0. */
export function Roof({ w, h, d, ...b }: Base & { w: number; h: number; d: number }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  }, [w, h, d]);
  return (
    <Shell {...b}>
      <primitive object={geo} attach="geometry" />
    </Shell>
  );
}

/** A cloth flag that ripples in the wind. Attached at its left edge. */
export function Flag({ position, color, w = 1, h = 0.6, speed = 5 }: { position: V3; color: string; w?: number; h?: number; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const { geo, base } = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 10, 3);
    g.translate(w / 2, 0, 0);
    return { geo: g, base: Float32Array.from(g.attributes.position.array) };
  }, [w, h]);
  const offset = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime * speed + offset;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      pos.setZ(i, Math.sin(x * 5 - t) * 0.12 * (x / w));
      pos.setY(i, base[i * 3 + 1] - Math.sin(x * 3 - t * 0.7) * 0.03 * (x / w));
    }
    pos.needsUpdate = true;
  });
  return <mesh ref={ref} geometry={geo} position={position} castShadow material={toon(color, undefined, true)} />;
}

/** Spins its children around Y. */
export function Spin({ speed = 1, children, position }: { speed?: number; children: ReactNode; position?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/** Bobs its children up and down. */
export function Bob({ amp = 0.15, speed = 1.5, children, position }: { amp?: number; speed?: number; children: ReactNode; position?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = (position?.[1] ?? 0) + Math.sin(clock.elapsedTime * speed + phase) * amp;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}
