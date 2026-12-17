import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, toon } from './materials';

export type V3 = [number, number, number];

/** Stable 32-bit hash of a string (FNV-1a), for deterministic per-building variation. */
export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A deterministic animation phase in [0, 2π) derived from an id. */
export const phaseOf = (s: string) => ((hashSeed(s) % 10000) / 10000) * Math.PI * 2;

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
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <Shell {...b}>
      <primitive object={geo} attach="geometry" />
    </Shell>
  );
}

/** A cloth flag that ripples in the wind. Attached at its left edge. */
export function Flag({
  position,
  rotation,
  color,
  w = 1,
  h = 0.6,
  speed = 5,
  phase = 0,
}: {
  position: V3;
  rotation?: V3;
  color: string;
  w?: number;
  h?: number;
  speed?: number;
  /** Animation offset (radians), so neighbouring flags don't wave in lockstep. */
  phase?: number;
}) {
  const { geo, base } = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 10, 3);
    g.translate(w / 2, 0, 0);
    return { geo: g, base: Float32Array.from(g.attributes.position.array) };
  }, [w, h]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime * speed + phase;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      pos.setZ(i, Math.sin(x * 5 - t) * 0.12 * (x / w));
      pos.setY(i, base[i * 3 + 1] - Math.sin(x * 3 - t * 0.7) * 0.03 * (x / w));
    }
    pos.needsUpdate = true;
    // Without fresh normals the ripple shades like a flat plane.
    geo.computeVertexNormals();
  });
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow material={toon(color, undefined, true)} />;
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
export function Bob({
  amp = 0.15,
  speed = 1.5,
  phase = 0,
  children,
  position,
}: {
  amp?: number;
  speed?: number;
  /** Animation offset (radians). */
  phase?: number;
  children: ReactNode;
  position?: V3;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = (position?.[1] ?? 0) + Math.sin(clock.elapsedTime * speed + phase) * amp;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/** One instance's transform for <Many>. */
export interface Xf {
  p: V3;
  r?: V3;
  s?: V3 | number;
}

/**
 * Static instanced copies of one geometry (pass it as the child): one draw call
 * for repeated parts such as crenellations, columns and railing posts.
 */
export function Many({
  items,
  color,
  emissive,
  shadow = true,
  doubleSide,
  children,
}: {
  items: Xf[];
  color: string;
  emissive?: string;
  shadow?: boolean;
  doubleSide?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    items.forEach(({ p, r, s }, i) => {
      o.position.set(...p);
      o.rotation.set(...(r ?? [0, 0, 0]));
      if (typeof s === 'number') o.scale.setScalar(s);
      else o.scale.set(...(s ?? [1, 1, 1]));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      args={[undefined, undefined, items.length]}
      castShadow={shadow}
      receiveShadow
      material={toon(color, emissive, doubleSide)}
    >
      {children}
    </instancedMesh>
  );
}

/** A window on a wall: `p` is the wall-surface point, `ry` turns it to face outward (0 = +Z). */
export interface Win {
  p: V3;
  ry?: number;
  w?: number;
  h?: number;
}

/** Framed glowing windows: two draw calls however many there are. */
export function Windows({ items, frame = C.woodDark, glow = C.glow }: { items: Win[]; frame?: string; glow?: string }) {
  const { frames, panes } = useMemo(
    () => ({
      frames: items.map(({ p, ry = 0, w = 0.3, h = 0.4 }): Xf => ({ p, r: [0, ry, 0], s: [w + 0.12, h + 0.12, 0.06] })),
      panes: items.map(({ p, ry = 0, w = 0.3, h = 0.4 }): Xf => ({
        p: [p[0] + Math.sin(ry) * 0.025, p[1], p[2] + Math.cos(ry) * 0.025],
        r: [0, ry, 0],
        s: [w, h, 0.06],
      })),
    }),
    [items],
  );
  return (
    <>
      <Many items={frames} color={frame}>
        <boxGeometry />
      </Many>
      <Many items={panes} color={glow} emissive={glow} shadow={false}>
        <boxGeometry />
      </Many>
    </>
  );
}

/**
 * Cottage roof with the ridge along local Z: two overhanging slabs over a
 * wall-coloured gable that fills the `inner` × `innerD` wall top. Base at y=0.
 */
export function SlabRoof({
  w,
  h,
  d,
  inner,
  innerD,
  color,
  wall,
  ridge = C.woodDark,
  t = 0.12,
  position,
  rotation,
}: {
  w: number;
  h: number;
  d: number;
  inner: number;
  innerD: number;
  color: string;
  wall: string;
  ridge?: string;
  t?: number;
  position?: V3;
  rotation?: V3;
}) {
  const a = Math.atan2(h, w / 2);
  const len = Math.hypot(w / 2, h) + 0.08;
  const nx = (Math.sin(a) * t) / 2;
  const ny = (Math.cos(a) * t) / 2;
  return (
    <group position={position} rotation={rotation}>
      <Box size={[len, t, d]} position={[w / 4 + nx, h / 2 + ny, 0]} rotation={[0, 0, -a]} color={color} />
      <Box size={[len, t, d]} position={[-w / 4 - nx, h / 2 + ny, 0]} rotation={[0, 0, a]} color={color} />
      <Box size={[0.16, 0.12, d + 0.04]} position={[0, h + t * 0.7, 0]} color={ridge} />
      <Roof w={inner} h={(h * inner) / w} d={innerD} color={wall} />
    </group>
  );
}

/** A hanging swallow-tail banner on a rod. `position` is the top centre; it hangs down and faces +Z. */
export function Banner({
  position,
  rotation,
  color,
  w = 0.5,
  h = 1,
  trim = C.gold,
}: {
  position: V3;
  rotation?: V3;
  color: string;
  w?: number;
  h?: number;
  trim?: string;
}) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, -h);
    s.lineTo(0, -h + Math.min(0.22, h * 0.25));
    s.lineTo(-w / 2, -h);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  }, [w, h]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} castShadow receiveShadow material={toon(color)} />
      <Box size={[w + 0.14, 0.06, 0.06]} position={[0, 0, 0.02]} color={C.woodDark} shadow={false} />
      <Box size={[w * 0.32, w * 0.32, 0.03]} position={[0, -h * 0.42, 0.055]} rotation={[0, 0, Math.PI / 4]} color={trim} shadow={false} />
    </group>
  );
}
