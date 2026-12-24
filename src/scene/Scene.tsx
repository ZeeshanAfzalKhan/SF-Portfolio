import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { homeFov, parkedPose } from '../camera';
import { useStore } from '../store';
import { DebugStats } from './DebugStats';
import { useFailOnContextLost } from './contextLost';
import { setLoopPaused } from './pause';
import { nextQuality, startQuality, type Quality } from './quality';
import { World } from './World';

/** `?debug=1` puts per-frame draw-call and triangle counts on window.__renderStats. */
const debug = () => new URLSearchParams(window.location.search).get('debug') === '1';

/** Before start the camera waits 70 out along HOME_DIR; CameraRig aims it and flies it in. */
const initialCamera = () => ({ fov: homeFov(window.innerWidth / window.innerHeight), position: parkedPose().position });

/** Touch-first devices (phones, tablets) skip the post effects (see quality.ts). */
const coarsePointer = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

/**
 * A soft glow on the brightest things (lit windows, lanterns, the crystal) and a
 * light vignette. No tone mapping either way (the canvas is `flat`), so the scene
 * looks the same with the effects on or off, apart from the glow and vignette.
 * Multisampling only below 1.25x pixel density: on sharper screens the pixels are
 * small enough that the edges read clean without it, and it is the costliest part.
 */
function Effects({ dpr }: { dpr: number }) {
  return (
    <EffectComposer multisampling={dpr >= 1.25 ? 0 : 2}>
      <Bloom mipmapBlur luminanceThreshold={1.15} luminanceSmoothing={0.2} intensity={1.1} radius={0.7} />
      <Vignette offset={0.35} darkness={0.35} />
    </EffectComposer>
  );
}

/**
 * Redraws the shadow map every other frame instead of every frame. Most of the
 * village is still; the villagers, clouds and bounces that move still cast
 * moving shadows, at 30 updates a second, which the eye doesn't tell apart.
 */
function ShadowsEveryOtherFrame() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);
  const frame = useRef(0);
  useFrame(() => {
    if (frame.current++ % 2 === 0) gl.shadowMap.needsUpdate = true;
  });
  return null;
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
  // Sharpness adapts to the device: it steps down while frames run slow, and the
  // post effects go only if the lowest sharpness is still too slow (see quality.ts).
  const [quality, setQuality] = useState<Quality>(() => startQuality(window.devicePixelRatio || 1, coarsePointer()));
  const step = (dir: 'up' | 'down' | 'fallback') => setQuality((q) => nextQuality(q, dir, window.devicePixelRatio || 1));
  return (
    <Canvas shadows flat dpr={quality.dpr} camera={initialCamera()} onCreated={({ gl }) => setCanvas(gl.domElement)}>
      <PerformanceMonitor
        onIncline={() => step('up')}
        onDecline={() => step('down')}
        flipflops={4}
        onFallback={() => step('fallback')}
      />
      <World />
      {quality.effects && <Effects dpr={quality.dpr} />}
      <ShadowsEveryOtherFrame />
      <PauseWhenUnseen />
      {debug() && <DebugStats />}
    </Canvas>
  );
}
