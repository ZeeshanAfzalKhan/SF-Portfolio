import { useEffect, useState } from 'react';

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
        throw new Error('WebGL context lost');
      });
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas]);
}
