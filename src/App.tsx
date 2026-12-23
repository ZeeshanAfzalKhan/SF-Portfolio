import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { store } from './store';
import { QuickView, QuickViewLayer } from './ui/QuickView';
import { hasWebGL } from './webgl';

// Everything of the village is loaded on demand, so the no-WebGL page never
// downloads three.js, R3F or drei (the Scene chunk), nor the HUD and panels.
const Scene = lazy(() => import('./scene/Scene').then((m) => ({ default: m.Scene })));
const Splash = lazy(() => import('./ui/Splash').then((m) => ({ default: m.Splash })));
const Hud = lazy(() => import('./ui/Hud').then((m) => ({ default: m.Hud })));
const Panel = lazy(() => import('./ui/Panel').then((m) => ({ default: m.Panel })));

const openQuickView = () => store.set({ quickView: true });

/**
 * If the village fails (a lazy chunk that won't load, offline or after a redeploy,
 * or a WebGL context R3F can't create), show the Quick View page instead of a
 * blank screen: the plain-text version must always be there.
 */
class VillageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <QuickView /> : this.props.children;
  }
}

// The overlays come first in the DOM so Tab reaches the skip button, the splash,
// then the HUD, then the open building panel, before the building labels inside
// the canvas. Layers: HUD z 50 < panel z 55 < splash z 60 < Quick View z 70.
export function App() {
  // Decided once: without WebGL (or with ?nowebgl=1) Quick View is the whole page.
  const [webgl] = useState(() => !store.get().noWebGL && hasWebGL());
  if (!webgl) return <QuickView />;
  return (
    <>
      <button type="button" className="skip-link" onClick={openQuickView}>
        Open Quick View
      </button>
      <VillageBoundary>
        {/* The UI chunks are small; the Scene's own boundary keeps the splash from waiting for three.js. */}
        <Suspense fallback={null}>
          <Splash />
          <Hud />
          <Panel />
        </Suspense>
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </VillageBoundary>
      <QuickViewLayer />
    </>
  );
}
