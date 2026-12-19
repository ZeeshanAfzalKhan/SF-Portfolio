import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { contactShadowTexture } from './textures';

export type ShadowSpot = { x: number; z: number; footprint: number };

/**
 * Soft dark contact-shadow blobs on the ground, one per item, sized from its footprint.
 * One instanced mesh, so one draw call however many there are.
 *
 * The building layer renders this for the set of buildings it actually mounts, so a
 * shadow only ever sits under a building that is there. An empty `items` array renders nothing.
 */
export function GroundShadows({ items }: { items: ShadowSpot[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#1c2a10',
        map: contactShadowTexture(),
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    [],
  );
  useLayoutEffect(() => () => material.dispose(), [material]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    items.forEach((b, i) => {
      o.position.set(b.x, 0.045, b.z);
      o.rotation.set(-Math.PI / 2, 0, 0);
      o.scale.setScalar(b.footprint * 2.5);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  if (items.length === 0) return null;
  return (
    // The instance count is fixed when the mesh is made, so a new count makes a new mesh.
    <instancedMesh key={items.length} ref={ref} args={[undefined, material, items.length]} renderOrder={1}>
      <planeGeometry />
    </instancedMesh>
  );
}
