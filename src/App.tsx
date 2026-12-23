import { Scene } from './scene/Scene';
import { Hud } from './ui/Hud';
import { Splash } from './ui/Splash';

// The overlays come first in the DOM so Tab reaches the splash, then the HUD,
// before the building labels inside the canvas.
export function App() {
  return (
    <>
      <Splash />
      <Hud />
      <Scene />
    </>
  );
}
