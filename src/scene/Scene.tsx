import { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { homeFov, parkedPose } from '../camera';
import { useStore } from '../store';
import { DebugStats } from './DebugStats';
import { useFailOnContextLost } from './contextLost';
import { setLoopPaused } from './pause';
import { World } from './World';

/** `?debug=1` puts per-frame draw-call and triangle counts on window.__renderStats. */
const debug = () => new URLSearchParams(window.location.search).get('debug') === '1';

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

/**
 * Stops rendering while nobody can see the village: the tab is hidden, or
 * Quick View covers it. The frame clock skips the paused time.
 */
function PauseWhenUnseen() {
  const get = useThree((s) => s.get);
  const covered = useStore((s) => s.quickView);
  useEffect(() => {
    const sync = () => setLoopPaused(get(), document.hidden || covered);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [get, covered]);
  return null;
}

/** The full-screen 3D village. */
export function Scene() {
  // A context lost mid-visit hands over to the Quick View page (App's boundary).
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  useFailOnContextLost(canvas);
  return (
    <Canvas shadows flat dpr={[1, 1.75]} camera={initialCamera()} onCreated={({ gl }) => setCanvas(gl.domElement)}>
      <World />
      <Effects />
      <PauseWhenUnseen />
      {debug() && <DebugStats />}
    </Canvas>
  );
}
