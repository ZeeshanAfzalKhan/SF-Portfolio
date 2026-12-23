import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const KEEP = ['position', 'normal', 'uv'];

/** `mesh`'s transform relative to `root`, from local matrices (so a root scaled to 0 doesn't matter). */
function relativeMatrix(mesh: THREE.Object3D, root: THREE.Object3D): THREE.Matrix4 | null {
  const m = new THREE.Matrix4();
  for (let o: THREE.Object3D | null = mesh; o !== root; o = o.parent) {
    if (!o || o.userData.animated) return null;
    o.updateMatrix();
    m.premultiply(o.matrix);
  }
  return m;
}

/** A non-indexed copy of `geo` with only position, normal and uv, moved by `m`; null if it lacks one. */
function bake(geo: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry | null {
  if (!KEEP.every((k) => geo.getAttribute(k))) return null;
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const name of Object.keys(g.attributes)) if (!KEEP.includes(name)) g.deleteAttribute(name);
  g.morphAttributes = {};
  g.clearGroups();
  return g.applyMatrix4(m);
}

/**
 * Merges the static parts under `root` (meshes marked `userData.batch`, see
 * parts.tsx) into one mesh per material and shadow setting, so a building costs
 * a handful of draw calls instead of dozens. The merged meshes are added to
 * `root` and the originals are hidden, not removed: React still owns them, and
 * they keep answering pointer rays (three's raycaster ignores `visible`), while
 * the merged copies take none. Skipped: anything under a group marked
 * `userData.animated`, instanced and transparent meshes, mirrored parts, and
 * materials with only one part. Returns an undo function.
 */
export function batchStatic(root: THREE.Object3D): () => void {
  const groups = new Map<string, { material: THREE.Material; castShadow: boolean; meshes: THREE.Mesh[]; geos: THREE.BufferGeometry[] }>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.userData.batch || (mesh as THREE.InstancedMesh).isInstancedMesh || !mesh.visible) return;
    const material = mesh.material;
    if (Array.isArray(material) || material.transparent) return;
    const m = relativeMatrix(mesh, root);
    if (!m || m.determinant() <= 0) return;
    const geo = bake(mesh.geometry, m);
    if (!geo) return;
    const key = `${material.uuid}|${mesh.castShadow}|${mesh.receiveShadow}`;
    const group = groups.get(key) ?? { material, castShadow: mesh.castShadow, meshes: [], geos: [] };
    group.meshes.push(mesh);
    group.geos.push(geo);
    groups.set(key, group);
  });

  const added: THREE.Mesh[] = [];
  const hidden: THREE.Mesh[] = [];
  for (const { material, castShadow, meshes, geos } of groups.values()) {
    const merged = meshes.length > 1 ? mergeGeometries(geos) : null;
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = meshes[0].receiveShadow;
    mesh.raycast = () => {};
    root.add(mesh);
    added.push(mesh);
    for (const m of meshes) {
      m.visible = false;
      hidden.push(m);
    }
  }

  return () => {
    for (const m of added) {
      root.remove(m);
      m.geometry.dispose();
    }
    for (const m of hidden) m.visible = true;
  };
}
