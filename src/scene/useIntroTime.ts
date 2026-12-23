import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { advanceIntro } from './anim';

/**
 * Seconds of intro since the village started (null before), built from frame
 * times capped per frame, so a long frame pauses the drop-in instead of
 * skipping it (A16). Call it before the caller's own useFrame and read
 * `.current` there: every caller then advances in step.
 */
export function useIntroTime() {
  const started = useStore((s) => s.started);
  const t = useRef<number | null>(null);
  useFrame((_, dt) => {
    t.current = advanceIntro(t.current, started, dt);
  });
  return t;
}
