import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, rng, toon, toonUnique } from './materials';
import { islandOutline, onOpenLawn, PATH_HALF_W, type Pt } from '../layout';
import { pathSegments } from '../paths';
import { ISLAND_HALF, PLAZA_HALF_IN, PLAZA_HALF_OUT } from '../village';

/**
 * A THREE.Shape from [x, z] points. Shape space (u, v) is world (x, -z), so after
 * the -90° X rotation in `flat` the outline lands the right way round, not mirrored.
 */
const toShape = (pts: Pt[]) => new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));

/** Lay shape-space geometry flat: +z (the extrusion and the cap normals) becomes world +y. */
const flat = <T extends THREE.BufferGeometry>(g: T) => g.rotateX(-Math.PI / 2);

/** A flat ring between two closed [x, z] outlines (either winding). */
function ringGeometry(outer: Pt[], inner: Pt[]) {
  const shape = toShape(outer);
  shape.holes.push(new THREE.Path(inner.map(([x, z]) => new THREE.Vector2(x, -z))));
  return flat(new THREE.ShapeGeometry(shape));
}

/** Cheap repeatable hash of a position, in [0, 1). Equal points get equal values, so shared vertices stay welded. */
const hash3 = (x: number, y: number, z: number) => {
  const h = Math.sin(Math.round(x * 100) * 12.9898 + Math.round(y * 100) * 78.233 + Math.round(z * 100) * 37.719) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * Extrude an outline into a slab from y = `top` down `depth`, then scale each ring of
 * vertices toward the centre from 1 at the top to `bottomScale` at the bottom. `rock`
 * pushes the lower rings in and out at random for a chipped, rocky face.
 */
function slab(outline: Pt[], top: number, depth: number, bottomScale: number, steps = 1, rock = 0) {
  const g = flat(new THREE.ExtrudeGeometry(toShape(outline), { depth, steps, bevelEnabled: false }));
  g.translate(0, top - depth, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const f = (top - y) / depth;
    const k = THREE.MathUtils.lerp(1, bottomScale, f) * (1 + rock * f * (hash3(x, y, z) - 0.5));
    p.setXYZ(i, x * k, y, z * k);
  }
  // ExtrudeGeometry is non-indexed, so this gives every face its own normal: crisp low-poly facets.
  g.computeVertexNormals();
  return g;
}

/** Offsets out from the grass edge: the top of the sand rim, and the inner and outer edges of the foam band. */
const SAND_TOP = 1.2;
const FOAM_IN = 1.5;
const FOAM_OUT = 2.3;

function Terrain() {
  const { top, under, sand } = useMemo(
    () => ({
      // Grass top with dirt sides that lean in a little (17 → about 15.6).
      top: slab(islandOutline(0, 192), 0, 1.2, 0.92),
      // A coarser, smaller outline, tapering hard and chipped, for the rocky underside.
      under: slab(islandOutline(-1.5, 60), -1.2, 3, 0.64, 3, 0.14),
      // The beach: just below the grass, flaring out slightly as it runs under the water.
      sand: slab(islandOutline(SAND_TOP, 192), -0.45, 0.6, (ISLAND_HALF + 1.6) / (ISLAND_HALF + SAND_TOP)),
    }),
    [],
  );
  // ExtrudeGeometry groups: 0 the caps, 1 the sides.
  const topMats = useMemo(() => [toon(C.grass), toon(C.dirt)], []);
  return (
    <group>
      <mesh geometry={top} material={topMats} receiveShadow />
      <mesh geometry={under} material={toon(C.rock)} />
      <mesh geometry={sand} material={toon(C.sand)} receiveShadow />
    </group>
  );
}

function Foam() {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const geo = useMemo(() => ringGeometry(islandOutline(FOAM_OUT, 192), islandOutline(FOAM_IN, 192)), []);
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

const PATCH_TONES = ['#86d35c', '#6cbd47'];

/** Soft low-poly blobs of lighter and darker grass, so the lawn isn't one flat colour. */
function GrassPatches() {
  const patches = useMemo(() => {
    const rand = rng(64);
    const out: Array<{ g: THREE.ShapeGeometry; x: number; z: number; size: number; tone: string }> = [];
    for (let tries = 0; out.length < 18 && tries < 600; tries++) {
      const size = 1.1 + rand() * 1.5;
      const x = (rand() * 2 - 1) * ISLAND_HALF;
      const z = (rand() * 2 - 1) * ISLAND_HALF;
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

/** Corners of a centred square of half-side `h`. */
const square = (h: number): Pt[] => [[h, h], [-h, h], [-h, -h], [h, -h]];

/** The square courtyard round the Keep, with low stone curbs on both edges. */
function Plaza() {
  const { paving, curbs } = useMemo(
    () => ({
      paving: ringGeometry(square(PLAZA_HALF_OUT), square(PLAZA_HALF_IN)),
      curbs: [PLAZA_HALF_IN, PLAZA_HALF_OUT].map((h) => ringGeometry(square(h + 0.1), square(h - 0.1))),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={paving} position={[0, 0.02, 0]} material={toon(C.plaza)} receiveShadow />
      {curbs.map((g, i) => (
        <mesh key={i} geometry={g} position={[0, 0.03, 0]} material={toon(C.stoneDark)} receiveShadow />
      ))}
    </group>
  );
}

/**
 * A path strip as a thin slab: square at the door, cut along the courtyard edge it
 * leaves from, so it meets the square plaza flush even when it runs in at a slant.
 */
function stripGeometry(from: Pt, to: Pt) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const [sx, sz] = [-dz * PATH_HALF_W, dx * PATH_HALF_W];
  // The courtyard edge the strip starts on: x = ±half or z = ±half.
  const alongX = Math.abs(from[0]) >= Math.abs(from[1]);
  const edge = Math.sign(alongX ? from[0] : from[1]) * PLAZA_HALF_OUT;
  const onEdge = (px: number, pz: number): Pt => {
    const t = alongX ? (edge - px) / dx : (edge - pz) / dz;
    return [px + dx * t, pz + dz * t];
  };
  const outline: Pt[] = [
    onEdge(from[0] + sx, from[1] + sz),
    onEdge(from[0] - sx, from[1] - sz),
    [to[0] - sx, to[1] - sz],
    [to[0] + sx, to[1] + sz],
  ];
  const g = flat(new THREE.ExtrudeGeometry(toShape(outline), { depth: 0.06, bevelEnabled: false }));
  return g.translate(0, 0.01, 0);
}

function Paths() {
  const strips = useMemo(() => pathSegments().map(({ from, to }) => stripGeometry(from, to)), []);
  return (
    <group>
      {strips.map((g, i) => (
        <mesh key={i} geometry={g} material={toon(C.path)} receiveShadow />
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
