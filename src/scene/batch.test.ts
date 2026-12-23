import { describe, expect, test } from 'vitest';
import * as THREE from 'three';
import { batchStatic } from './batch';

const red = new THREE.MeshBasicMaterial({ color: 'red' });
const blue = new THREE.MeshBasicMaterial({ color: 'blue' });

/** A part that may be batched, the way parts.tsx marks its meshes. */
function part(geo: THREE.BufferGeometry, mat: THREE.Material, at: [number, number, number], shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...at);
  m.castShadow = shadow;
  m.receiveShadow = true;
  m.userData.batch = true;
  return m;
}

const drawn = (root: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  root.traverseVisible((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
  return out;
};

const triangles = (meshes: THREE.Mesh[]) =>
  meshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);

describe('batching static parts', () => {
  test('merges parts that share a material and shadow setting into one mesh each', () => {
    const root = new THREE.Group();
    const inner = new THREE.Group();
    inner.position.set(0, 2, 0);
    inner.scale.setScalar(0); // a building still waiting to drop in: its own transform is not baked
    root.add(inner);
    inner.add(part(new THREE.BoxGeometry(), red, [1, 0, 0]));
    inner.add(part(new THREE.CylinderGeometry(0.5, 0.5, 1), red, [-1, 0, 0]));
    inner.add(part(new THREE.BoxGeometry(), blue, [0, 0, 1]));
    inner.add(part(new THREE.BoxGeometry(), red, [0, 0, -1], false));
    const before = triangles(drawn(root));
    batchStatic(inner);
    const now = drawn(inner);
    expect(now).toHaveLength(3); // red + shadow, blue, red without shadow
    expect(triangles(now)).toBe(before);
    const merged = now.find((m) => m.material === red && m.castShadow)!;
    merged.geometry.computeBoundingBox();
    // The two red parts sit at x = ±1 inside `inner`, whatever `inner` itself does.
    expect(merged.geometry.boundingBox!.min.x).toBeCloseTo(-1.5);
    expect(merged.geometry.boundingBox!.max.x).toBeCloseTo(1.5);
    expect(merged.parent).toBe(inner);
  });

  test('leaves animated subtrees, unmarked meshes, instanced meshes and mirrored parts alone', () => {
    const root = new THREE.Group();
    const spin = new THREE.Group();
    spin.userData.animated = true;
    spin.add(part(new THREE.BoxGeometry(), red, [0, 0, 0]));
    root.add(spin);
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), red));
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(), red, 2);
    inst.userData.batch = true;
    root.add(inst);
    const mirrored = part(new THREE.BoxGeometry(), red, [0, 0, 0]);
    mirrored.scale.set(-1, 1, 1);
    root.add(mirrored);
    root.add(part(new THREE.BoxGeometry(), red, [3, 0, 0]));
    batchStatic(root);
    // Only one batchable part, so nothing is merged at all.
    expect(drawn(root)).toHaveLength(5);
  });

  test('the merged mesh takes no pointer hits; the hidden originals still do', () => {
    const root = new THREE.Group();
    root.add(part(new THREE.BoxGeometry(), red, [1, 0, 0]));
    root.add(part(new THREE.BoxGeometry(), red, [-1, 0, 0]));
    batchStatic(root);
    root.updateMatrixWorld();
    const ray = new THREE.Raycaster(new THREE.Vector3(1, 0, 5), new THREE.Vector3(0, 0, -1));
    const hits = ray.intersectObject(root, true);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.object.userData.batch)).toBe(true);
  });

  test('undo removes the merged meshes and shows the originals again', () => {
    const root = new THREE.Group();
    root.add(part(new THREE.BoxGeometry(), red, [1, 0, 0]));
    root.add(part(new THREE.BoxGeometry(), red, [-1, 0, 0]));
    const undo = batchStatic(root);
    expect(drawn(root)).toHaveLength(1);
    undo();
    expect(drawn(root)).toHaveLength(2);
    expect(root.children).toHaveLength(2);
  });
});
