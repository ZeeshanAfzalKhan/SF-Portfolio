/**
 * Whether the village can render: a WebGL2 context can be created (A5).
 * Checks for WebGL2RenderingContext first, so jsdom never touches getContext (R5).
 * The probe context is released at once, so it doesn't count against the
 * browser's limit on live contexts.
 */
export function hasWebGL(): boolean {
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
