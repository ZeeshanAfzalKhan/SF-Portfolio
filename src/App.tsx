import { Scene } from './scene/Scene';
import { Hud } from './ui/Hud';
import { Panel } from './ui/Panel';
import { Splash } from './ui/Splash';

// The overlays come first in the DOM so Tab reaches the splash, then the HUD,
// then the open building panel, before the building labels inside the canvas.
// Layers: HUD z 50 < panel z 55 < splash z 60.
export function App() {
  return (
    <>
      <Splash />
      <Hud />
      <Panel />
      <Scene />
    </>
  );
}
