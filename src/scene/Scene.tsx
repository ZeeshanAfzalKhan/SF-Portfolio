import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { homeFov, parkedPose } from '../camera';
import { World } from './World';

/** Before start the camera waits 70 out along HOME_DIR; CameraRig aims it and flies it in. */
const initialCamera = () => ({ fov: homeFov(window.innerWidth / window.innerHeight), position: parkedPose().position });

/** Touch-first devices (phones, tablets) skip the post effects. */
const coarsePointer = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

/**
 * A soft glow on the brightest things (lit windows, lanterns, the crystal) and a
 * light vignette. Off on touch devices, and switched off for good if the frame
 * rate drops. No tone mapping either way (the canvas is `flat`), so the scene
 * looks the same with the effects on or off, apart from the glow and vignette.
 */
function Effects() {
  const [on, setOn] = useState(() => !coarsePointer());
  if (!on) return null;
  return (
    <>
      <PerformanceMonitor onDecline={() => setOn(false)} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={1.15} luminanceSmoothing={0.2} intensity={1.1} radius={0.7} />
        <Vignette offset={0.35} darkness={0.35} />
      </EffectComposer>
    </>
  );
}

/** The full-screen 3D village. */
export function Scene() {
  return (
    <Canvas shadows flat dpr={[1, 1.75]} camera={initialCamera()}>
      <World />
      <Effects />
    </Canvas>
  );
}
