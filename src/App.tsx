import { Component, lazy, Suspense, useState, type ReactNode } from 'react';
import { reloadPage } from './reload';
import { ContextLostError } from './scene/contextLost';
import { store } from './store';
import { QuickView, QuickViewLayer } from './ui/QuickView';
import { Splash } from './ui/Splash';
import { hasWebGL } from './webgl';

// The village is loaded on demand, so the no-WebGL page never downloads
// three.js, R3F or drei (the Scene chunk), nor the HUD and panels. The splash
// (about 1 kB) is part of the main chunk, so the very first frame already
// shows it instead of empty sky while a chunk loads.
const Scene = lazy(() => import('./scene/Scene').then((m) => ({ default: m.Scene })));
const Hud = lazy(() => import('./ui/Hud').then((m) => ({ default: m.Hud })));
const Panel = lazy(() => import('./ui/Panel').then((m) => ({ default: m.Panel })));

const openQuickView = () => store.set({ quickView: true });

/**
 * If the village fails (a lazy chunk that won't load, offline or after a redeploy,
 * a WebGL context R3F can't create, or one lost mid-visit), show the Quick View
 * page instead of a blank screen: the plain-text version must always be there.
 * It replaces everything, the skip button and the Quick View overlay included,
 * so the page is never shown twice.
 */
class VillageBoundary extends Component<{ children: ReactNode }, { failed: boolean; lost: boolean }> {
  state = { failed: false, lost: false };
  static getDerivedStateFromError(error: unknown) {
    return { failed: true, lost: error instanceof ContextLostError };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    // A lost context (common when a phone backgrounds the tab) usually comes back on reload.
    return <QuickView onReload={this.state.lost ? reloadPage : undefined} />;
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
    <VillageBoundary>
      <button type="button" className="skip-link" onClick={openQuickView}>
        Open Quick View
      </button>
      <Splash />
      {/* The UI chunks are small; the Scene's own boundary keeps them from waiting for three.js. */}
      <Suspense fallback={null}>
        <Hud />
        <Panel />
      </Suspense>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <QuickViewLayer />
    </VillageBoundary>
  );
}
