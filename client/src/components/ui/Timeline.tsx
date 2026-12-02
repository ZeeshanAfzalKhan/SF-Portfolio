import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export interface TimelineItem {
  key: string;
  period: string;
  title: string;
  subtitle: string;
  body?: ReactNode;
}

function Entry({ item, i }: { item: TimelineItem; i: number }) {
  const reveal = useScrollReveal(i * 0.08);
  return (
    <motion.li {...reveal} className="relative pb-10 pl-8 last:pb-0">
      {/* Node on the vertical line */}
      <span className="absolute left-[-5px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-bg" aria-hidden />
      <p className="font-mono text-xs text-mern">{item.period}</p>
      <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
      <p className="text-sm text-muted">{item.subtitle}</p>
      {item.body && <div className="mt-3 text-sm text-muted">{item.body}</div>}
    </motion.li>
  );
}

/** Vertical timeline: a gradient line on the left with entries hanging off it. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative border-l border-transparent [border-image:linear-gradient(rgb(var(--accent-sf)),rgb(var(--accent-mern)))_1]">
      {items.map((item, i) => (
        <Entry key={item.key} item={item} i={i} />
      ))}
    </ol>
  );
}
