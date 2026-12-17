import { Canvas } from '@react-three/fiber';
import { HOME_DIR, framingDistance } from '../camera';
import { World } from './World';

function homePosition(): [number, number, number] {
  const d = framingDistance(window.innerWidth / window.innerHeight);
  return [HOME_DIR[0] * d, HOME_DIR[1] * d, HOME_DIR[2] * d];
}

/** The full-screen 3D village. */
export function Scene() {
  return (
    <Canvas shadows flat dpr={[1, 1.75]} camera={{ fov: 35, position: homePosition() }}>
      <World />
    </Canvas>
  );
}
