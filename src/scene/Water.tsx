import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { edgeWobble, roundedSquareSdf } from '../layout';
import { CORNER_R, ISLAND_HALF } from '../village';

const DEEP = new THREE.Color('#3fb7e8');
const SHALLOW = new THREE.Color('#72dde2');
/** How far the sand's waterline sits out from the grass edge. */
const SAND_OFFSET = 1.6;
const SHALLOW_WIDTH = 7;

/**
 * Per-vertex multipliers on the deep colour: turquoise near the beach, fading
 * to plain #3fb7e8 a few units out (colours are linear, so values may exceed 1).
 */
function shallowsColors(geo: THREE.PlaneGeometry) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    // The plane is laid flat with rotation -90° about X, so world z = -y.
    const d = roundedSquareSdf(x, -y, ISLAND_HALF, CORNER_R) - edgeWobble(x, -y) - SAND_OFFSET;
    const f = Math.pow(THREE.MathUtils.clamp(1 - d / SHALLOW_WIDTH, 0, 1), 1.4);
    colors[i * 3] = THREE.MathUtils.lerp(1, SHALLOW.r / DEEP.r, f);
    colors[i * 3 + 1] = THREE.MathUtils.lerp(1, SHALLOW.g / DEEP.g, f);
    colors[i * 3 + 2] = THREE.MathUtils.lerp(1, SHALLOW.b / DEEP.b, f);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/** Shared by the material and the frame loop: seconds since the scene started. */
const uTime = { value: 0 };

/**
 * Low-poly animated sea. The waves are moved in the vertex shader (the same two
 * sine waves the CPU used to write into every vertex each frame), so nothing is
 * uploaded per frame. Flat shading derives facet normals in the shader.
 */
export function Water() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(140, 140, 70, 70);
    shallowsColors(g);
    return g;
  }, []);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: '#3fb7e8',
      flatShading: true,
      roughness: 0.3,
      transparent: true,
      opacity: 0.92,
      vertexColors: true,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.z = sin(position.x * 0.35 + uTime) * 0.12 + cos(position.y * 0.3 + 1.3 * uTime) * 0.1;',
        );
    };
    return m;
  }, []);
  useFrame(({ clock }) => {
    uTime.value = clock.elapsedTime;
  });
  return <mesh geometry={geo} material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} />;
}
