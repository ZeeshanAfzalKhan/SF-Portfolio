/**
 * Whether the village can render: a WebGL2 context can be created (A5).
 * Checks for WebGL2RenderingContext first, so jsdom never touches getContext (R5).
 */
export function hasWebGL(): boolean {
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  try {
    return document.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}
