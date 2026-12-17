import { useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C, coast, rng, toonUnique } from './materials';
import { pathSegments, scatter } from '../paths';
import { PLAZA_OUTER } from '../village';
import { WINDMILL, DOCK_ANGLE } from './Decor';
import { distToPath, onLawn, onOpenLawn } from './Island';

type Pt = [number, number];
type V3 = [number, number, number];

const TRUNK = '#7f5030';
const LEAVES = [C.leaf, C.leafDark, '#62bf45', '#47a53a'];
const PETALS = ['#ffffff', '#ffd84d', '#ff7aa8', '#ff5a4f', '#b48cff', '#ffffff'];

// Shared per-instance static props: matrices are written once, not every frame.
const STATIC = { frustumCulled: false, frames: 2 } as const;

// drei's <Instances> always attaches an instanceColor buffer, so every instanced mesh uses
// this white base tinted per instance. Kept apart from the cached toon() materials that
// plain meshes use, so three.js doesn't swap shader programs between instanced and plain draws.
const TINTED = toonUnique(C.white);

/** Island-angle convention used by village.ts: x = r·sin(a), z = r·cos(a). */
const polar = (r: number, deg: number): Pt => [r * Math.sin((deg * Math.PI) / 180), r * Math.cos((deg * Math.PI) / 180)];
const angleDiff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const TREE_COUNT = 70;
const CANOPY_R = 0.72;
const PATH_HALF_W = 0.65;

const clearOfWindmill = (x: number, z: number, gap: number) => Math.hypot(x - WINDMILL[0], z - WINDMILL[1]) > gap;

/**
 * The scatter(·, 7, 1.1) sequence, over-sampled with the same seed: the first 70
 * spots whose canopy (at its random scale) stays on the lawn and off the paths,
 * the plaza ring and the windmill.
 */
const trees = (() => {
  const rand = rng(77);
  const segs = pathSegments();
  return scatter(120, 7, 1.1)
    .map(([x, z]) => ({
      x,
      z,
      s: 0.8 + rand() * 0.5,
      rot: rand() * Math.PI * 2,
      leaf: LEAVES[Math.floor(rand() * LEAVES.length)],
      top: LEAVES[Math.floor(rand() * LEAVES.length)],
    }))
    .filter((t) => {
      const canopy = CANOPY_R * t.s;
      return (
        onLawn(t.x, t.z, canopy + 0.2) &&
        Math.hypot(t.x, t.z) - canopy > PLAZA_OUTER + 0.15 &&
        segs.every((s) => distToPath([t.x, t.z], s) > PATH_HALF_W + canopy + 0.05) &&
        clearOfWindmill(t.x, t.z, 2.1)
      );
    })
    .slice(0, TREE_COUNT);
})();

function Trees() {
  return (
    <group>
      <Instances limit={trees.length} material={TINTED} castShadow receiveShadow {...STATIC}>
        <cylinderGeometry args={[0.11, 0.16, 0.7, 6]} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.x, 0.35 * t.s, t.z]} scale={t.s} color={TRUNK} />
        ))}
      </Instances>
      <Instances limit={trees.length} material={TINTED} castShadow receiveShadow {...STATIC}>
        <coneGeometry args={[0.72, 1.15, 7]} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.x, 1.1 * t.s, t.z]} rotation={[0, t.rot, 0]} scale={t.s} color={t.leaf} />
        ))}
      </Instances>
      <Instances limit={trees.length} material={TINTED} castShadow receiveShadow {...STATIC}>
        <coneGeometry args={[0.52, 0.95, 7]} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.x, 1.75 * t.s, t.z]} rotation={[0, t.rot + 0.4, 0]} scale={t.s} color={t.top} />
        ))}
      </Instances>
    </group>
  );
}

function Rocks() {
  const rocks = useMemo(() => {
    const rand = rng(23);
    const out: { p: V3; s: V3; r: V3; c: string }[] = [];
    const add = (x: number, y: number, z: number, size: number) =>
      out.push({
        p: [x, y, z],
        s: [size * (0.9 + rand() * 0.4), size * (0.6 + rand() * 0.4), size * (0.9 + rand() * 0.4)],
        r: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI],
        c: rand() < 0.5 ? C.stoneDark : C.rock,
      });
    // On the grass: 10, clear of the trees.
    scatter(40, 21, 1.2)
      .filter(([x, z]) => onLawn(x, z, 0.6) && clearOfWindmill(x, z, 1.9) && trees.every((t) => Math.hypot(x - t.x, z - t.z) > 1))
      .slice(0, 10)
      .forEach(([x, z]) => add(x, 0.05, z, 0.25 + rand() * 0.2));
    // Around the coast: 7 on the sand rim and 8 in the water, away from the dock.
    const ring = (n: number, r0: number, r1: number, y: number, s0: number, s1: number) => {
      for (let placed = 0; placed < n; ) {
        const deg = rand() * 360;
        if (angleDiff(deg, DOCK_ANGLE) < 14) continue;
        const [x, z] = polar(1, deg);
        const r = (r0 + rand() * (r1 - r0)) * coast(Math.atan2(z, x));
        add(x * r, y, z * r, s0 + rand() * (s1 - s0));
        placed++;
      }
    };
    ring(7, 17.3, 17.9, -0.42, 0.3, 0.55);
    ring(8, 19.8, 25, -0.6, 0.5, 1.1);
    return out;
  }, []);
  return (
    <Instances limit={rocks.length} material={TINTED} castShadow receiveShadow {...STATIC}>
      <dodecahedronGeometry args={[1, 0]} />
      {rocks.map((k, i) => (
        <Instance key={i} position={k.p} scale={k.s} rotation={k.r} color={k.c} />
      ))}
    </Instances>
  );
}

function Flowers() {
  const flowers = useMemo(() => {
    const rand = rng(41);
    // 24 patches of 5: flowers look planted when they cluster.
    return scatter(24, 17, 1.4)
      .flatMap(([cx, cz]) =>
        Array.from({ length: 5 }, () => {
          const a = rand() * Math.PI * 2;
          const d = rand() * 0.4;
          return { x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, c: PETALS[Math.floor(rand() * PETALS.length)], s: 0.8 + rand() * 0.5 };
        }),
      )
      .filter((f) => onOpenLawn(f.x, f.z, 0.15) && clearOfWindmill(f.x, f.z, 1.6));
  }, []);
  return (
    <group>
      <Instances limit={flowers.length} material={TINTED} {...STATIC}>
        <cylinderGeometry args={[0.015, 0.015, 0.22, 3]} />
        {flowers.map((f, i) => (
          <Instance key={i} position={[f.x, 0.11 * f.s, f.z]} scale={f.s} color={C.grassDark} />
        ))}
      </Instances>
      <Instances limit={flowers.length} material={TINTED} castShadow {...STATIC}>
        <icosahedronGeometry args={[0.1, 0]} />
        {flowers.map((f, i) => (
          <Instance key={i} position={[f.x, 0.23 * f.s, f.z]} scale={f.s} color={f.c} />
        ))}
      </Instances>
    </group>
  );
}

function GrassTufts() {
  const geo = useMemo(() => {
    const blade = (x: number, z: number, tilt: number, h: number) => {
      const g = new THREE.ConeGeometry(0.05, h, 3);
      g.translate(0, h / 2, 0);
      g.rotateZ(tilt);
      g.translate(x, 0, z);
      return g;
    };
    return mergeGeometries([blade(0, 0, 0, 0.3), blade(0.07, 0.02, -0.35, 0.24), blade(-0.06, 0.03, 0.4, 0.22)]);
  }, []);
  const tufts = useMemo(() => {
    const rand = rng(53);
    return scatter(200, 31, 0.4)
      .map(([x, z]) => ({ x, z, rot: rand() * Math.PI * 2, s: 0.7 + rand() * 0.6, c: rand() < 0.6 ? C.grassDark : '#68b846' }))
      .filter((t) => onOpenLawn(t.x, t.z, 0.15) && clearOfWindmill(t.x, t.z, 1.6));
  }, []);
  return (
    <Instances limit={tufts.length} geometry={geo} material={TINTED} receiveShadow {...STATIC}>
      {tufts.map((t, i) => (
        <Instance key={i} position={[t.x, 0, t.z]} rotation={[0, t.rot, 0]} scale={t.s} color={t.c} />
      ))}
    </Instances>
  );
}

/** Instanced trees, rocks, flowers and grass tufts, seeded so every visit looks the same. */
export function Nature() {
  return (
    <group>
      <Trees />
      <Rocks />
      <Flowers />
      <GrassTufts />
    </group>
  );
}
