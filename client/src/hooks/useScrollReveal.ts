import { useReducedMotion, type MotionProps } from 'framer-motion';

/**
 * Framer Motion props for a fade/slide-up reveal when an element scrolls into view.
 * With prefers-reduced-motion, elements render immediately with no movement.
 */
export function useScrollReveal(delay = 0): MotionProps {
  const reduce = useReducedMotion();
  if (reduce) return {};
  return {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.5, ease: 'easeOut', delay },
  };
}
