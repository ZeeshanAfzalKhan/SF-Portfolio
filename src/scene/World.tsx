import { Environment, Lightformer } from '@react-three/drei';
import { Water } from './Water';
import { Island } from './Island';
import { Nature } from './Nature';
import { Decor } from './Decor';
import { Clouds } from './Clouds';
import { Buildings } from './Building';
import { CameraRig } from './CameraRig';
import { Villagers } from './Villagers';

const SKY = '#9fdcff';

/** Everything inside the Canvas: sky, lights, the island, its buildings and its surroundings. */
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
      <Buildings />
      <Villagers count={6} />
      <Clouds />
      <CameraRig />
    </>
  );
}
