import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import * as THREE from 'three';
import type { MapControls as MapControlsImpl } from 'three-stdlib';
import { HOME_DIR, type Pose, type Vec3, clampTarget, flightStep, focusPose, homeFov, homePose, parkedPose } from '../camera';
import { prefersReducedMotion, useStore } from '../store';
import { buildingById } from '../village';

const MIN_DIST = 12;
const MAX_DIST = 60;

const toVec3 = (v: THREE.Vector3): Vec3 => [v.x, v.y, v.z];

/**
 * The camera: map-style controls (drag to pan, wheel or pinch to zoom; the
 * 45° look is fixed), the fly-in from the parked pose on start, and the
 * fly-to when a building is selected. Any drag or zoom cancels a flight.
 * Scene.tsx parks the camera at HOME_DIR·70 before start. The 60 zoom limit
 * (maxDistance) is set each frame, once the camera has come in from there.
 */
export function CameraRig() {
  const controls = useRef<MapControlsImpl>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const started = useStore((s) => s.started);
  const selected = useStore((s) => s.selected);
  const goal = useRef<Pose | null>(null);
  const introDone = useRef(false);
  /** False while the camera is parked or flying in from past the zoom limit. */
  const limited = useRef(false);

  // The field of view follows the screen shape.
  useEffect(() => {
    camera.fov = homeFov(size.width / size.height);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useEffect(() => {
    if (!started) return;
    const b = buildingById(selected);
    if (b) {
      goal.current = focusPose(b, HOME_DIR, camera.fov, { w: size.width, h: size.height });
    } else if (!introDone.current) {
      goal.current = homePose(size.width / size.height);
    }
    introDone.current = true;
    // Deselecting leaves the camera where it is; a resize alone starts no flight.
  }, [started, selected]);

  // Aim the parked camera (Scene.tsx placed it) like the home view; a drag or zoom takes over from any flight.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.target.set(...parkedPose().target);
    camera.lookAt(c.target);
    const cancel = () => {
      goal.current = null;
    };
    c.addEventListener('start', cancel);
    return () => c.removeEventListener('start', cancel);
  }, [camera]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    // The parked pose (and the fly-in from it) sits past the zoom limit; the
    // limit applies once the camera is in and the visitor has control.
    if (!limited.current && started && (!goal.current || camera.position.distanceTo(c.target) <= MAX_DIST)) {
      limited.current = true;
    }
    c.maxDistance = limited.current ? MAX_DIST : Infinity;
    if (goal.current) {
      const step = flightStep({ target: toVec3(c.target), position: toVec3(camera.position) }, goal.current, dt, prefersReducedMotion());
      c.target.set(...step.pose.target);
      camera.position.set(...step.pose.position);
      if (step.done) goal.current = null;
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
