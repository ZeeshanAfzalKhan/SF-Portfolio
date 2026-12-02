import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

/** Glass card: reveals on scroll, lifts slightly and gains a faint gradient glow on hover. */
export function Card({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reveal = useScrollReveal(delay);
  const reduce = useReducedMotion();
  return (
    <motion.div
      {...reveal}
      // Framer owns this element's transform (for the reveal), so the hover lift goes through Framer too.
      whileHover={reduce ? undefined : { y: -4, transition: { duration: 0.2 } }}
      className={`glass group relative p-6 transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgb(var(--accent-sf)/0.35),0_8px_40px_-12px_rgb(var(--accent-mern)/0.35)] ${className}`}
    >
      {children}
    </motion.div>
  );
}
