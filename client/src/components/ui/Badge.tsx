import type { ReactNode } from 'react';

type Tone = 'default' | 'sf' | 'mern';

const tones: Record<Tone, string> = {
  default: 'border-line/15 text-muted',
  sf: 'border-sf/40 text-sf',
  mern: 'border-mern/40 text-mern',
};

/** CLI-style tag: square-ish corners, monospace, thin border. */
export function Badge({ children, tone = 'default' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border bg-bg/40 px-2 py-0.5 font-mono text-xs leading-5 ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
