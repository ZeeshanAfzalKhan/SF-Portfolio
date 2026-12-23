import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import * as THREE from 'three';
import type { MapControls as MapControlsImpl } from 'three-stdlib';
import { type Framing, type Pose, type Vec3, clampTarget, flightStep, framedPose, homeFov, nextFraming, parkedPose } from '../camera';
import { prefersReducedMotion, store, useStore } from '../store';

const MIN_DIST = 12;
const MAX_DIST = 60;

const toVec3 = (v: THREE.Vector3): Vec3 => [v.x, v.y, v.z];

interface Flight {
  goal: Pose;
  /** k = 1: reduced motion, or a reframe after a resize. */
  instant: boolean;
}

/**
 * The camera: map-style controls (drag to pan, wheel or pinch to zoom; the
 * 45° look is fixed), the fly-in from the parked pose on start, and the
 * fly-to on every selection. Any drag or zoom cancels a flight and drops the
 * framing; while something is framed (home or a building), a resize reframes
 * it for the new screen. Scene.tsx parks the camera 70 out before start, past
 * the 60 zoom limit, so maxDistance comes down to 60 once the camera is in.
 */
export function CameraRig() {
  const controls = useRef<MapControlsImpl>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const started = useStore((s) => s.started);
  const selectSeq = useStore((s) => s.selectSeq);
  const flight = useRef<Flight | null>(null);
  const framing = useRef<Framing>(null);
  const seen = useRef({ started: false, selectSeq: 0 });
  const viewport = useRef({ w: size.width, h: size.height });

  // Touches refs only, so the effects below can leave it out of their deps.
  const frame = (f: Framing, instant: boolean) => {
    framing.current = f;
    const goal = framedPose(f, viewport.current);
    flight.current = goal ? { goal, instant } : null;
  };

  // Start and selections. Reads `selected` from the store, so only the start flag and the selection count trigger it.
  useEffect(() => {
    const s = store.get();
    const next = nextFraming(s, seen.current);
    seen.current = { started: s.started, selectSeq: s.selectSeq };
    if (next !== undefined) frame(next, prefersReducedMotion());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `frame` only touches refs; `selected` is read from the store on purpose
  }, [started, selectSeq]);

  // The field of view follows the screen shape, and whatever is framed is reframed for the new screen.
  useEffect(() => {
    camera.fov = homeFov(size.width / size.height);
    camera.updateProjectionMatrix();
    const resized = viewport.current.w !== size.width || viewport.current.h !== size.height;
    viewport.current = { w: size.width, h: size.height };
    if (resized && framing.current !== null) frame(framing.current, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `frame` only touches refs
  }, [camera, size.width, size.height]);

  // Aim the parked camera (Scene.tsx placed it) like the home view; a drag or zoom takes over.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.target.set(...parkedPose().target);
    camera.lookAt(c.target);
    const cancel = () => {
      flight.current = null;
      framing.current = null;
    };
    c.addEventListener('start', cancel);
    return () => c.removeEventListener('start', cancel);
  }, [camera]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    if (flight.current) {
      const { goal, instant } = flight.current;
      const step = flightStep({ target: toVec3(c.target), position: toVec3(camera.position) }, goal, dt, instant);
      c.target.set(...step.pose.target);
      camera.position.set(...step.pose.position);
      if (step.done) flight.current = null;
    }
    // The zoom limit comes down to 60 once the camera is in, never snapping: if the
    // fly-in was cancelled further out, it follows the camera in from there.
    if (started && !flight.current) {
      c.maxDistance = Math.max(MAX_DIST, Math.min(c.maxDistance, camera.position.distanceTo(c.target)));
    }
    // Keep the view over the island; the camera moves by the same correction.
    const t = toVec3(c.target);
    const [x, y, z] = clampTarget(t);
    if (x !== t[0] || z !== t[2]) {
      camera.position.x += x - t[0];
      camera.position.z += z - t[2];
      c.target.set(x, y, z);
    }
    camera.lookAt(c.target);
  });

  return (
    <MapControls
      ref={controls}
      makeDefault
      enabled={started}
      enableDamping
      enableRotate={false}
      minDistance={MIN_DIST}
      minPolarAngle={0.5}
      maxPolarAngle={1.1}
      touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }}
    />
  );
}
