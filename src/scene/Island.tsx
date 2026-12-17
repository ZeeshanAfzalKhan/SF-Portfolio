import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, coast, rng, toon, toonUnique } from './materials';
import { pathSegments } from '../paths';
import { ISLAND_RADIUS, PLAZA_INNER, PLAZA_OUTER } from '../village';

/** Scale every vertex's x/z by the wobbly coastline for its angle. */
function coastify<T extends THREE.BufferGeometry>(geo: T): T {
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const k = coast(Math.atan2(z, x));
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

function Terrain() {
  const { top, under, sand } = useMemo(
    () => ({
      top: coastify(new THREE.CylinderGeometry(17, 15.5, 1.2, 64)),
      under: coastify(new THREE.CylinderGeometry(15.5, 11, 3, 64)),
      sand: coastify(new THREE.CylinderGeometry(18.2, 18.6, 0.6, 64)),
    }),
    [],
  );
  // CylinderGeometry groups: 0 side, 1 top cap, 2 bottom cap.
  const topMats = useMemo(() => [toon(C.dirt), toon(C.grass), toon(C.dirt)], []);
  return (
    <group>
      <mesh geometry={top} material={topMats} position={[0, -0.6, 0]} receiveShadow />
      <mesh geometry={under} material={toon(C.rock)} position={[0, -2.7, 0]} />
      <mesh geometry={sand} material={toon(C.sand)} position={[0, -0.75, 0]} receiveShadow />
    </group>
  );
}

function Foam() {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.RingGeometry(18.4, 19.2, 64);
    g.rotateX(-Math.PI / 2);
    return coastify(g);
  }, []);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.opacity = 0.62 + 0.2 * Math.sin(clock.elapsedTime * 1.6);
  });
  // Just above the highest wave crest (-0.6 + 0.22), so the waves never swallow it.
  return (
    <mesh geometry={geo} position={[0, -0.36, 0]} renderOrder={1}>
      <meshBasicMaterial ref={mat} color={C.white} transparent opacity={0.8} depthWrite={false} />
    </mesh>
  );
}

/** True if (x, z) lies at least `margin` inside the wobbly grass edge. */
export function onLawn(x: number, z: number, margin = 0): boolean {
  return Math.hypot(x, z) + margin < ISLAND_RADIUS * coast(Math.atan2(z, x));
}

const PATH_HALF_W = 0.65;
const SEGMENTS = pathSegments();

/** Distance from point p to a path strip's centre line. */
export function distToPath(p: [number, number], s: { from: [number, number]; to: [number, number] }) {
  const dx = s.to[0] - s.from[0];
  const dz = s.to[1] - s.from[1];
  const l2 = dx * dx + dz * dz || 1;
  const t = THREE.MathUtils.clamp(((p[0] - s.from[0]) * dx + (p[1] - s.from[1]) * dz) / l2, 0, 1);
  return Math.hypot(p[0] - (s.from[0] + t * dx), p[1] - (s.from[1] + t * dz));
}

/** True if a point is on open lawn: inside the coast and clear of the plaza ring and every path. */
export function onOpenLawn(x: number, z: number, margin = 0): boolean {
  return (
    onLawn(x, z, margin) &&
    Math.hypot(x, z) - margin > PLAZA_OUTER + 0.1 &&
    SEGMENTS.every((s) => distToPath([x, z], s) > PATH_HALF_W + margin)
  );
}

const PATCH_TONES = ['#86d35c', '#6cbd47'];

/** Soft low-poly blobs of lighter and darker grass, so the lawn isn't one flat colour. */
function GrassPatches() {
  const patches = useMemo(() => {
    const rand = rng(64);
    const out: Array<{ g: THREE.ShapeGeometry; x: number; z: number; size: number; tone: string }> = [];
    for (let tries = 0; out.length < 18 && tries < 600; tries++) {
      const size = 1.1 + rand() * 1.5;
      const r = PLAZA_OUTER + 1 + rand() * (ISLAND_RADIUS - 2 - (PLAZA_OUTER + 1));
      const a = rand() * Math.PI * 2;
      const x = r * Math.sin(a);
      const z = r * Math.cos(a);
      const rot = rand() * Math.PI;
      // A wobbly 9-sided blob, already rotated and moved to its world spot.
      const outline: THREE.Vector2[] = [];
      for (let k = 0; k < 9; k++) {
        const t = (k / 9) * Math.PI * 2;
        const rr = size * (0.75 + rand() * 0.4);
        const lx = Math.cos(t) * rr * 1.3;
        const lz = Math.sin(t) * rr;
        outline.push(new THREE.Vector2(x + lx * Math.cos(rot) - lz * Math.sin(rot), z + lx * Math.sin(rot) + lz * Math.cos(rot)));
      }
      // Every edge (sampled densely) must stay on open lawn: off the coast, plaza and paths.
      const clear = outline.every((p, k) => {
        const q = outline[(k + 1) % outline.length];
        for (let f = 0; f < 1; f += 0.2) {
          if (!onOpenLawn(p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, 0.15)) return false;
        }
        return true;
      });
      // Overlapping coplanar patches would z-fight.
      if (!clear || out.some((o) => Math.hypot(o.x - x, o.z - z) < (o.size + size) * 1.5)) continue;
      // Shape space (u, v) maps to world (x, -z) after the -90° X rotation below.
      const g = new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, -p.y))));
      g.rotateX(-Math.PI / 2);
      out.push({ g, x, z, size, tone: PATCH_TONES[out.length % 2] });
    }
    return out;
  }, []);
  const mats = useMemo(
    () => PATCH_TONES.map((c) => toonUnique(c, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })),
    [],
  );
  return (
    <group position={[0, 0.004, 0]}>
      {patches.map((p, i) => (
        <mesh key={i} geometry={p.g} material={mats[PATCH_TONES.indexOf(p.tone)]} receiveShadow />
      ))}
    </group>
  );
}

function Plaza() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={toon(C.plaza)} receiveShadow>
        <ringGeometry args={[PLAZA_INNER, PLAZA_OUTER, 48]} />
      </mesh>
      {/* Low stone curbs on both edges give the ring a crisp, built look. */}
      {[PLAZA_INNER, PLAZA_OUTER].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={toon(C.stoneDark)} receiveShadow>
          <ringGeometry args={[r - 0.1, r + 0.1, 48]} />
        </mesh>
      ))}
    </group>
  );
}

function Paths() {
  const strips = useMemo(
    () =>
      SEGMENTS.map(({ from, to }) => {
        const dx = to[0] - from[0];
        const dz = to[1] - from[1];
        return {
          position: [(from[0] + to[0]) / 2, 0.04, (from[1] + to[1]) / 2] as [number, number, number],
          rotationY: Math.atan2(dx, dz),
          length: Math.hypot(dx, dz),
        };
      }),
    [],
  );
  return (
    <group>
      {strips.map((s, i) => (
        <mesh key={i} position={s.position} rotation={[0, s.rotationY, 0]} material={toon(C.path)} receiveShadow>
          <boxGeometry args={[1.3, 0.06, s.length]} />
        </mesh>
      ))}
    </group>
  );
}

/** The island itself: terrain, sand rim, foam, plaza and path strips. */
export function Island() {
  return (
    <group>
      <Terrain />
      <GrassPatches />
      <Foam />
      <Plaza />
      <Paths />
    </group>
  );
}
