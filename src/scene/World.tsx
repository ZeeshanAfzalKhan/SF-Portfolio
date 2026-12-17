import { MapControls } from '@react-three/drei';
import { C } from './materials';
import { Water } from './Water';
import { Island } from './Island';
import { Nature } from './Nature';
import { Decor } from './Decor';
import { Clouds } from './Clouds';

const SKY = '#9fdcff';

/** Everything inside the Canvas: sky, lights, the island and its surroundings. */
export function World() {
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 45, 110]} />
      <hemisphereLight args={['#ffffff', C.grass, 1]} />
      <directionalLight
        position={[18, 30, 10]}
        intensity={2.6}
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
      <Water />
      <Island />
      <Nature />
      <Decor />
      <Clouds />
      {/* Placeholder controls; the camera rig task owns the final settings. */}
      <MapControls makeDefault />
    </>
  );
}
