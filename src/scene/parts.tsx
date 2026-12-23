import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { batchStatic } from './batch';
import { C, painted, toon, type PaintedSurface } from './materials';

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
  /** Casts a shadow? By default only parts at least SMALL_PART across do. */
  shadow?: boolean;
  doubleSide?: boolean;
  /** Painted surface (MeshStandardMaterial); without it the part keeps the cel-shaded toon look. */
  surface?: PaintedSurface;
}

/** The material for a part: painted when it names a surface, toon otherwise. */
const matOf = ({ color, emissive, doubleSide, surface }: Pick<Base, 'color' | 'emissive' | 'doubleSide' | 'surface'>) =>
  surface ? painted(surface, color, emissive, doubleSide) : toon(color, emissive, doubleSide);

/**
 * Parts smaller than this across (largest side, world units, after scaling)
 * cast no shadow: at the village's viewing distance their shadows are a pixel
 * or two, and each shadow caster costs a draw call in the shadow pass.
 */
export const SMALL_PART = 0.3;

const scaleOf = (scale?: V3 | number) => (scale === undefined ? 1 : typeof scale === 'number' ? Math.abs(scale) : Math.max(...scale.map(Math.abs)));

/** Whether a part `largest` across (before `scale`) is big enough to cast a shadow. */
export const castsShadow = (largest: number, scale?: V3 | number) => largest * scaleOf(scale) >= SMALL_PART;

/** Thinner than this, a box shows no bevel worth its triangles. */
const THIN = 0.1;

/** The bevel radius a box of `size` gets for a requested `bevel`: none for thin parts. */
export const bevelOf = (size: V3, bevel?: number) => (bevel && Math.min(...size) >= THIN ? bevel : 0);

/** Marks a part StaticBatch may merge. */
const BATCH = { batch: true };
/** Marks a group whose transform changes after mount (spinning, bobbing, orbiting): StaticBatch leaves it alone. */
export const ANIMATED = { animated: true };

/**
 * Merges the static parts inside it into one mesh per material once mounted
 * (see batchStatic): a building's dozens of parts draw in a handful of calls.
 * Anything that moves must sit in a group marked `userData={ANIMATED}`.
 */
export function StaticBatch({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => batchStatic(ref.current!), []);
  return <group ref={ref}>{children}</group>;
}

/** One part: `largest` (its biggest side before scaling) decides the default shadow. */
function Shell({ position, rotation, scale, shadow, largest, children, ...m }: Base & { largest: number; children: ReactNode }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow={shadow ?? castsShadow(largest, scale)} receiveShadow material={matOf(m)} userData={BATCH}>
      {children}
    </mesh>
  );
}

/** A box; with `bevel` its edges are rounded by that radius (a shared, cached geometry). */
export const Box = ({ size = [1, 1, 1], bevel, ...b }: Base & { size?: V3; bevel?: number }) => {
  const r = bevelOf(size, bevel);
  return (
    <Shell {...b} largest={Math.max(...size)}>
      {r ? <primitive object={bevelBox(size[0], size[1], size[2], r)} attach="geometry" /> : <boxGeometry args={size} />}
    </Shell>
  );
};

const bevelBoxes = new Map<string, THREE.BufferGeometry>();

/**
 * A shared, cached rounded-box geometry, built the way drei's RoundedBox builds
 * its own, but once per size and with smooth (creased) normals on the bevels.
 */
export function bevelBox(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const key = `${w}|${h}|${d}|${r}`;
  let g = bevelBoxes.get(key);
  if (!g) {
    const rad = Math.min(r, Math.min(w, h, d) / 2 - 0.001);
    const eps = 0.00001;
    const shape = new THREE.Shape();
    shape.absarc(eps, eps, eps, -Math.PI / 2, -Math.PI, true);
    shape.absarc(eps, h - rad * 2, eps, Math.PI, Math.PI / 2, true);
    shape.absarc(w - rad * 2, h - rad * 2, eps, Math.PI / 2, 0, true);
    shape.absarc(w - rad * 2, eps, eps, 0, -Math.PI / 2, true);
    const e = new THREE.ExtrudeGeometry(shape, {
      depth: d - rad * 2,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: rad - eps,
      bevelThickness: rad,
      curveSegments: 2,
    });
    e.center();
    g = toCreasedNormals(e, 0.4);
    bevelBoxes.set(key, g);
  }
  return g;
}

const coneRoofs = new Map<string, THREE.BufferGeometry>();

/**
 * A cached tower roof: a cone of base radius `r` and height `h` whose sides bow
 * inwards and flare out into a thick, rounded eave lip. Base at y=0. With four
 * segments it is a square hip roof facing ±x/±z, its corners at radius `r`.
 */
function coneRoof(r: number, h: number, seg = 12): THREE.BufferGeometry {
  const key = `${r}|${h}|${seg}`;
  let g = coneRoofs.get(key);
  if (!g) {
    const lip = Math.min(0.16, h * 0.1);
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, -0.001), new THREE.Vector2(r * 0.86, 0), new THREE.Vector2(r, lip * 0.2), new THREE.Vector2(r * 1.0, lip * 0.75), new THREE.Vector2(r * 0.95, lip)];
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      // Concave sides: the radius falls away faster than a straight cone near the eave.
      pts.push(new THREE.Vector2(r * 0.95 * Math.pow(1 - t, 1.35), lip + (h - lip) * t));
    }
    g = new THREE.LatheGeometry(pts, seg);
    // A four-sided roof is turned so its faces (not its corners) point along ±x and ±z.
    if (seg === 4) g.rotateY(Math.PI / 4);
    coneRoofs.set(key, g);
  }
  return g;
}

/** A tower roof (see coneRoof). Shingled by default. */
export const ConeRoof = ({ r = 1, h = 1.5, seg = 12, surface = 'shingles', ...b }: Base & { r?: number; h?: number; seg?: number }) => (
  <Shell {...b} surface={surface} largest={Math.max(2 * r, h)}>
    <primitive object={coneRoof(r, h, seg)} attach="geometry" />
  </Shell>
);

/** A cached flared tower roof as a <Many> child. */
export const ConeRoofGeo = ({ r, h, seg = 12 }: { r: number; h: number; seg?: number }) => <primitive object={coneRoof(r, h, seg)} attach="geometry" />;

/** A cached bevelled box as a <Many> child, so instanced parts get rounded edges too. */
export const BevelGeo = ({ args: [w, h, d], r = 0.04 }: { args: V3; r?: number }) => <primitive object={bevelBox(w, h, d, r)} attach="geometry" />;

export const Cyl = ({ rt = 0.5, rb = 0.5, h = 1, seg = 12, ...b }: Base & { rt?: number; rb?: number; h?: number; seg?: number }) => (
  <Shell {...b} largest={Math.max(2 * rt, 2 * rb, h)}>
    <cylinderGeometry args={[rt, rb, h, seg]} />
  </Shell>
);

export const Cone = ({ r = 0.5, h = 1, seg = 12, ...b }: Base & { r?: number; h?: number; seg?: number }) => (
  <Shell {...b} largest={Math.max(2 * r, h)}>
    <coneGeometry args={[r, h, seg]} />
  </Shell>
);

export const Ball = ({ r = 0.5, w = 12, hs = 10, ...b }: Base & { r?: number; w?: number; hs?: number }) => (
  <Shell {...b} largest={2 * r}>
    <sphereGeometry args={[r, w, hs]} />
  </Shell>
);

export const Dome = ({ r = 1, ...b }: Base & { r?: number }) => (
  <Shell {...b} largest={2 * r}>
    <sphereGeometry args={[r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
  </Shell>
);

/**
 * Gable roof: triangle w×h, ridge running along local Z for depth d. Base sits at y=0.
 * Its eaves overhang the w×d it covers by `overhang` (15% by default) and its edges are bevelled.
 */
export function Roof({ w, h, d, overhang = 0.15, bevel = 0.04, ...b }: Base & { w: number; h: number; d: number; overhang?: number; bevel?: number }) {
  const geo = useMemo(() => {
    const W = w * (1 + overhang) - bevel * 2;
    const D = d * (1 + overhang) - bevel * 2;
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(0, h - bevel);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
    g.translate(0, bevel, -D / 2);
    return g;
  }, [w, h, d, overhang, bevel]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <Shell {...b} largest={Math.max(w, h, d)}>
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
  surface,
}: {
  position: V3;
  rotation?: V3;
  color: string;
  w?: number;
  h?: number;
  speed?: number;
  surface?: PaintedSurface;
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
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow material={matOf({ color, doubleSide: true, surface })} />;
}

/** Spins its children around Y. */
export function Spin({ speed = 1, children, position }: { speed?: number; children: ReactNode; position?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });
  return (
    <group ref={ref} position={position} userData={ANIMATED}>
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
    <group ref={ref} position={position} userData={ANIMATED}>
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
  shadow,
  doubleSide,
  surface,
  colors,
  children,
}: {
  items: Xf[];
  color: string;
  emissive?: string;
  /** Casts a shadow? By default only if the geometry, at the biggest item's scale, is at least SMALL_PART across. */
  shadow?: boolean;
  doubleSide?: boolean;
  surface?: PaintedSurface;
  /** Optional colour per item, multiplied with `color` (pass white to use them as they are). */
  colors?: string[];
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
      if (colors) mesh.setColorAt(i, new THREE.Color(colors[i]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (shadow === undefined) {
      const geo = mesh.geometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const largest = Math.max(...geo.boundingBox!.getSize(new THREE.Vector3()).toArray());
      mesh.castShadow = items.some(({ s }) => castsShadow(largest, s));
    } else mesh.castShadow = shadow;
  }, [items, colors, shadow]);
  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      args={[undefined, undefined, items.length]}
      receiveShadow
      material={matOf({ color, emissive, doubleSide, surface })}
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

/** Offset `l` (window-local x, y, z) from `p`, turned by `ry` about Y. */
const along = (p: V3, ry: number, [lx, ly, lz]: V3): V3 => [
  p[0] + lx * Math.cos(ry) + lz * Math.sin(ry),
  p[1] + ly,
  p[2] - lx * Math.sin(ry) + lz * Math.cos(ry),
];

/**
 * Glowing windows set deep in chunky frames: each has a frame of four bars, a
 * deeper sill and a cross mullion standing proud of a recessed pane. Two draw
 * calls however many there are.
 */
export function Windows({
  items,
  frame = C.woodDark,
  glow = C.glow,
  frameSurface = 'planks',
}: {
  items: Win[];
  frame?: string;
  glow?: string;
  frameSurface?: PaintedSurface;
}) {
  const { frames, panes } = useMemo(() => {
    const fw = 0.075;
    const D = 0.13;
    const dz = 0.045;
    return {
      frames: items.flatMap(({ p, ry = 0, w = 0.3, h = 0.4 }): Xf[] => {
        const r: V3 = [0, ry, 0];
        return [
          { p: along(p, ry, [0, h / 2 + fw / 2, dz]), r, s: [w + fw * 2, fw, D] },
          { p: along(p, ry, [0, -h / 2 - fw * 0.6, dz + 0.03]), r, s: [w + fw * 2 + 0.1, fw * 1.25, D + 0.06] },
          { p: along(p, ry, [w / 2 + fw / 2, 0, dz]), r, s: [fw, h, D] },
          { p: along(p, ry, [-w / 2 - fw / 2, 0, dz]), r, s: [fw, h, D] },
          { p: along(p, ry, [0, 0, 0.035]), r, s: [0.04, h, 0.05] },
          { p: along(p, ry, [0, h * 0.08, 0.035]), r, s: [w, 0.04, 0.05] },
        ];
      }),
      panes: items.map(({ p, ry = 0, w = 0.3, h = 0.4 }): Xf => ({ p: along(p, ry, [0, 0, 0]), r: [0, ry, 0], s: [w + 0.01, h + 0.01, 0.04] })),
    };
  }, [items]);
  return (
    <>
      <Many items={frames} color={frame} surface={frameSurface}>
        <boxGeometry />
      </Many>
      <Many items={panes} color={glow} emissive={glow} shadow={false} surface="plain">
        <boxGeometry />
      </Many>
    </>
  );
}

/**
 * Chunky cottage roof with the ridge along local Z: two thick, bevelled shingle
 * slabs over a wall-coloured gable that fills the `inner` × `innerD` wall top,
 * a rounded ridge and gold finials at both ends. The eaves overhang the walls by
 * 15% unless `w`/`d` say otherwise. Base at y=0.
 */
export function SlabRoof({
  inner,
  innerD,
  h,
  w = inner * 1.15,
  d = innerD * 1.15,
  color,
  wall,
  wallSurface = 'plaster',
  ridge = C.woodDark,
  finial = C.gold,
  t = 0.2,
  position,
  rotation,
}: {
  inner: number;
  innerD: number;
  h: number;
  w?: number;
  d?: number;
  color: string;
  wall: string;
  wallSurface?: PaintedSurface;
  ridge?: string;
  finial?: string;
  t?: number;
  position?: V3;
  rotation?: V3;
}) {
  const a = Math.atan2(h, w / 2);
  const len = Math.hypot(w / 2, h) + t * 0.6;
  const nx = (Math.sin(a) * t) / 2;
  const ny = (Math.cos(a) * t) / 2;
  const top = h + t * 0.75;
  const ends = useMemo((): Xf[] => [-1, 1].map((sz) => ({ p: [0, top + 0.06, sz * (d / 2 + 0.02)] })), [top, d]);
  // Local +x runs up each slab, so the shingle courses lap downhill on both sides.
  const slabs = useMemo(
    (): Xf[] => [
      { p: [w / 4 + nx, h / 2 + ny, 0], r: [0, 0, Math.PI - a] },
      { p: [-w / 4 - nx, h / 2 + ny, 0], r: [0, 0, a] },
    ],
    [w, h, nx, ny, a],
  );
  return (
    <group position={position} rotation={rotation}>
      <Many items={slabs} color={color} surface="shingles">
        <BevelGeo args={[len, t, d]} r={0.07} />
      </Many>
      <Cyl rt={t * 0.62} rb={t * 0.62} h={d + 0.04} seg={10} position={[0, top - t * 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} color={ridge} surface="planks" />
      <Many items={ends} color={finial} surface="plain">
        <sphereGeometry args={[t * 0.6, 10, 8]} />
      </Many>
      <Roof w={inner} h={(h * inner) / w} d={innerD} overhang={0} bevel={0} color={wall} surface={wallSurface} />
    </group>
  );
}

/** One hanging banner: `p` is the top centre; it hangs down and faces +Z (turned by `r`). */
export interface BannerItem {
  p: V3;
  color: string;
  w?: number;
  h?: number;
  r?: V3;
}

let bannerGeo: THREE.ExtrudeGeometry | null = null;

/** A unit swallow-tail banner (1 wide, 1 tall, hanging from y=0), scaled per banner (cached). */
function banner() {
  if (!bannerGeo) {
    const s = new THREE.Shape();
    s.moveTo(-0.5, 0);
    s.lineTo(0.5, 0);
    s.lineTo(0.5, -1);
    s.lineTo(0, -0.8);
    s.lineTo(-0.5, -1);
    s.closePath();
    bannerGeo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
  }
  return bannerGeo;
}

/** Hanging swallow-tail banners on rods, each with a diamond emblem. Three draw calls however many. */
export function Banners({ items, trim = C.gold }: { items: BannerItem[]; trim?: string }) {
  const { cloth, rods, gems, colors } = useMemo(() => {
    const at = ({ p, r = [0, 0, 0] }: BannerItem, local: V3): V3 => {
      const v = new THREE.Vector3(...local).applyEuler(new THREE.Euler(...r));
      return [p[0] + v.x, p[1] + v.y, p[2] + v.z];
    };
    return {
      cloth: items.map((b): Xf => ({ p: b.p, r: b.r, s: [b.w ?? 0.5, b.h ?? 1, 1] })),
      rods: items.map((b): Xf => ({ p: at(b, [0, 0, 0.03]), r: [b.r?.[0] ?? 0, b.r?.[1] ?? 0, (b.r?.[2] ?? 0) + Math.PI / 2], s: [1, (b.w ?? 0.5) + 0.18, 1] })),
      gems: items.map((b): Xf => ({ p: at(b, [0, -(b.h ?? 1) * 0.42, 0.075]), r: [b.r?.[0] ?? 0, b.r?.[1] ?? 0, Math.PI / 4], s: [(b.w ?? 0.5) * 0.34, (b.w ?? 0.5) * 0.34, 1] })),
      colors: items.map((b) => b.color),
    };
  }, [items]);
  return (
    <>
      <Many items={cloth} colors={colors} color={C.white} surface="plain">
        <primitive object={banner()} attach="geometry" />
      </Many>
      <Many items={rods} color={C.woodDark} surface="planks" shadow={false}>
        <cylinderGeometry args={[0.045, 0.045, 1, 8]} />
      </Many>
      <Many items={gems} color={trim} surface="plain" shadow={false}>
        <BevelGeo args={[1, 1, 0.04]} r={0.012} />
      </Many>
    </>
  );
}

const archGeos = new Map<string, THREE.ExtrudeGeometry>();

/**
 * An arched slab (a door leaf or its stone surround): `w` wide and `h` tall to the
 * top of its round head, `depth` thick along z. Base at y=0, centred on x and z. Cached.
 */
function archGeometry(w: number, h: number, depth: number): THREE.ExtrudeGeometry {
  const key = `${w}|${h}|${depth}`;
  let g = archGeos.get(key);
  if (!g) {
    const r = w / 2;
    const s = new THREE.Shape();
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, h - r);
    s.absarc(0, h - r, r, 0, Math.PI, false);
    s.closePath();
    const bev = Math.min(0.02, depth / 4);
    g = new THREE.ExtrudeGeometry(s, { depth: depth - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, -(depth - bev * 2) / 2);
    archGeos.set(key, g);
  }
  return g;
}

/** An arched door or surround (see archGeometry). */
export const Arch = ({ w, h, depth = 0.1, ...b }: Base & { w: number; h: number; depth?: number }) => (
  <Shell {...b} largest={Math.max(w, h, depth)}>
    <primitive object={archGeometry(w, h, depth)} attach="geometry" />
  </Shell>
);

/** A cached arch (see archGeometry) as a <Many> child. */
export const ArchGeo = ({ w, h, depth = 0.1 }: { w: number; h: number; depth?: number }) => (
  <primitive object={archGeometry(w, h, depth)} attach="geometry" />
);

let barrelGeo: THREE.LatheGeometry | null = null;

/** A bulging barrel, 0.56 tall and about 0.23 in radius, base at y=0 (cached). */
function barrel() {
  if (!barrelGeo) {
    const pts = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1].map((t) => new THREE.Vector2(0.19 + Math.sin(t * Math.PI) * 0.045, t * 0.56));
    barrelGeo = new THREE.LatheGeometry([new THREE.Vector2(0, 0), ...pts, new THREE.Vector2(0, 0.56)], 12);
  }
  return barrelGeo;
}

/** Wooden barrels with iron hoops. Each item's `p` is the barrel's base. Two draw calls. */
export function Barrels({ items }: { items: Xf[] }) {
  const hoops = useMemo(
    () =>
      items.flatMap(({ p, s }): Xf[] => {
        const k = typeof s === 'number' ? s : 1;
        return [0.1, 0.46].map((y): Xf => ({ p: [p[0], p[1] + y * k, p[2]], s: k }));
      }),
    [items],
  );
  return (
    <>
      <Many items={items} color={C.wood} surface="planks">
        <primitive object={barrel()} attach="geometry" />
      </Many>
      <Many items={hoops} color={C.iron} surface="plain" shadow={false}>
        <cylinderGeometry args={[0.226, 0.226, 0.05, 12]} />
      </Many>
    </>
  );
}

/** Bevelled wooden crates, 0.46 on a side. Each item's `p` is the crate's base. One draw call. */
export function Crates({ items, color = C.plank }: { items: Xf[]; color?: string }) {
  const placed = useMemo(
    () =>
      items.map(({ p, r, s }): Xf => {
        const k = typeof s === 'number' ? s : 1;
        return { p: [p[0], p[1] + 0.23 * k, p[2]], r, s };
      }),
    [items],
  );
  return (
    <Many items={placed} color={color} surface="planks">
      <BevelGeo args={[0.46, 0.46, 0.46]} r={0.05} />
    </Many>
  );
}

/** Glowing lanterns, round and a little squat. `p` is the lantern's centre. One draw call. */
export function Lanterns({ items, glow = C.glow }: { items: Xf[]; glow?: string }) {
  return (
    <Many items={items} color={glow} emissive={glow} surface="plain" shadow={false}>
      <cylinderGeometry args={[0.085, 0.07, 0.22, 8]} />
    </Many>
  );
}
