import { useLayoutEffect, useMemo, useRef } from 'react';
import { Environment, Lightformer, MapControls } from '@react-three/drei';
import * as THREE from 'three';
import { contactShadowTexture } from './textures';
import { Water } from './Water';
import { Island } from './Island';
import { Nature } from './Nature';
import { Decor } from './Decor';
import { Clouds } from './Clouds';
import { buildings } from '../village';

const SKY = '#9fdcff';

/** A soft dark blob on the ground under every building, sized from its footprint. One draw call. */
function GroundShadows() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#1c2a10', map: contactShadowTexture(), transparent: true, opacity: 0.42, depthWrite: false }),
    [],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    buildings.forEach((b, i) => {
      o.position.set(b.x, 0.045, b.z);
      o.rotation.set(-Math.PI / 2, 0, 0);
      o.scale.setScalar(b.footprint * 2.5);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  useLayoutEffect(() => () => material.dispose(), [material]);
  return (
    <instancedMesh ref={ref} args={[undefined, material, buildings.length]} renderOrder={1}>
      <planeGeometry />
    </instancedMesh>
  );
}

/** Everything inside the Canvas: sky, lights, the island and its surroundings. */
export function World() {
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 45, 110]} />
      <hemisphereLight args={['#fff6e6', '#7fae4e', 1.05]} />
      <directionalLight
        position={[18, 30, 10]}
        color="#fff0d6"
        intensity={2.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* A faint cool fill from the far side, so shaded faces keep their shape. */}
      <directionalLight position={[-16, 12, -8]} color="#cfe2ff" intensity={0.35} />
      {/*
        Soft image-based fill for the painted buildings and the trees (the toon island ignores it):
        warm sky above, grass bounce below, built once in code from two light cards.
      */}
      <Environment resolution={64} frames={1} environmentIntensity={0.55}>
        <color attach="background" args={['#cfe8ff']} />
        <Lightformer intensity={1.6} color="#fff1d8" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[24, 24, 1]} />
        <Lightformer intensity={0.6} color="#8fbf5a" position={[0, -8, 0]} rotation-x={-Math.PI / 2} scale={[24, 24, 1]} />
      </Environment>
      <Water />
      <Island />
      <Nature />
      <Decor />
      <GroundShadows />
      <Clouds />
      {/* Placeholder controls; the camera rig task owns the final settings. */}
      <MapControls makeDefault />
    </>
  );
}
