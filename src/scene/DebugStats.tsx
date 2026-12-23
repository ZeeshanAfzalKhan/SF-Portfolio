import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';

/** What one frame cost, split by pass. Written to `window.__renderStats` with `?debug=1`. */
export interface RenderStats {
  /** Draw calls and triangles of the scene render, shadow map excluded. */
  main: { calls: number; triangles: number };
  /** Draw calls and triangles of the shadow map. */
  shadow: { calls: number; triangles: number };
  /** Everything in the frame, post effects included. */
  total: { calls: number; triangles: number };
  frames: number;
}

declare global {
  interface Window {
    __renderStats?: RenderStats;
  }
}

/**
 * Measuring aid, mounted only with `?debug=1`: counts draw calls and triangles
 * per frame, split into the shadow pass, the main scene pass and the total
 * (with the post effects), and keeps the latest frame on `window.__renderStats`.
 */
export function DebugStats() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const info = gl.info;
    const render = gl.render.bind(gl);
    const shadowRender = gl.shadowMap.render.bind(gl.shadowMap);
    let main = { calls: 0, triangles: 0 };
    let shadow = { calls: 0, triangles: 0 };
    let frames = 0;
    const snap = () => ({ calls: info.render.calls, triangles: info.render.triangles });
    const since = (a: { calls: number; triangles: number }) => ({ calls: info.render.calls - a.calls, triangles: info.render.triangles - a.triangles });
    info.autoReset = false;
    gl.shadowMap.render = (lights, s, camera) => {
      const before = snap();
      shadowRender(lights, s, camera);
      const d = since(before);
      shadow = { calls: shadow.calls + d.calls, triangles: shadow.triangles + d.triangles };
    };
    gl.render = (s: THREE.Object3D, camera: THREE.Camera) => {
      if (s === scene) {
        // A new frame starts with the scene render: publish the last one, then count afresh.
        window.__renderStats = { main, shadow, total: snap(), frames };
        info.reset();
        main = { calls: 0, triangles: 0 };
        shadow = { calls: 0, triangles: 0 };
        frames++;
        render(s, camera);
        const all = snap();
        main = { calls: all.calls - shadow.calls, triangles: all.triangles - shadow.triangles };
        return;
      }
      render(s, camera);
    };
    console.info('[debug] render stats on window.__renderStats');
    return () => {
      gl.render = render;
      gl.shadowMap.render = shadowRender;
      info.autoReset = true;
    };
  }, [gl, scene]);
  return null;
}
