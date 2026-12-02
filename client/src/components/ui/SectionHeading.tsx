import { motion, useReducedMotion } from 'framer-motion';
import { useScrollReveal } from '../../hooks/useScrollReveal';

/** Section title with a monospace "path" label and gradient divider. */
export function SectionHeading({ label, title, intro }: { label: string; title: string; intro?: string }) {
  const reveal = useScrollReveal();
  const reduce = useReducedMotion();
  return (
    <motion.header {...reveal} className="mb-10 max-w-2xl">
      <p className="mb-2 font-mono text-xs uppercase tracking-widest text-mern">// {label}</p>
      <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      {/* Divider draws itself left-to-right when the heading scrolls into view. */}
      <motion.div
        className="mt-4 h-px w-24 origin-left bg-accent"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
        aria-hidden
      />
      {intro && <p className="mt-4 text-muted">{intro}</p>}
    </motion.header>
  );
}
