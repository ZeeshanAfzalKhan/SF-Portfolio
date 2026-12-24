import { useEffect, useState } from 'react';

/** Thrown into the error boundary when the canvas loses its WebGL context, so it can offer a reload. */
export class ContextLostError extends Error {
  constructor() {
    super('WebGL context lost');
    this.name = 'ContextLostError';
  }
}

/**
 * If the canvas loses its WebGL context mid-visit (a GPU reset, a driver
 * crash, too many contexts), rethrows into the nearest error boundary, which
 * swaps the village for the Quick View page: a dead canvas must never be the
 * only thing on screen.
 */
export function useFailOnContextLost(canvas: HTMLCanvasElement | null): void {
  const [, fail] = useState<never>();
  useEffect(() => {
    if (!canvas) return;
    const onLost = () =>
      fail(() => {
        throw new ContextLostError();
      });
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas]);
}
