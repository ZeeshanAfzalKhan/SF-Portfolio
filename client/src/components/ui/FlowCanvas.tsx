import { useReducedMotion } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';

/** One full request cycle plus a short pause before it repeats. */
const CYCLE_MS = 5500;

/*
 * Hero signature: a Flow Builder-style canvas showing how a web app talks to Salesforce.
 * One request travels React → Express → Salesforce → database → back to React, on a loop.
 *
 * Geometry is in SVG user units (viewBox 350×300). Packets move with CSS transforms,
 * which inside SVG are measured in user units, so the animation scales with the canvas.
 * Under prefers-reduced-motion the global CSS collapses the animations to their end state.
 */

const W = 130; // node width
const H = 56; // node height

interface FlowNode {
  id: string;
  x: number;
  y: number;
  title: string;
  sub: string;
  tag: string;
  tone: 'accent' | 'data' | 'muted';
  hitAt?: number[]; // seconds when a packet arrives (node briefly highlights)
}

const NODES: FlowNode[] = [
  { id: 'react', x: 10, y: 10, title: 'React app', sub: 'Vite, Redux', tag: 'UI', tone: 'muted', hitAt: [4.4] },
  { id: 'node', x: 10, y: 122, title: 'Express API', sub: 'Node.js', tag: 'API', tone: 'data', hitAt: [0.9, 2.3, 3.7] },
  { id: 'sf', x: 210, y: 122, title: 'Salesforce', sub: 'REST, SOAP', tag: 'CRM', tone: 'accent', hitAt: [1.6] },
  { id: 'db', x: 10, y: 234, title: 'Database', sub: 'MongoDB, SQL', tag: 'DB', tone: 'muted', hitAt: [3.0] },
];

// Packets: start point, travel vector and start time (s). Each runs 0.6s.
const PACKETS = [
  { x: 75, y: 66, dx: 0, dy: 56, t: 0.3 }, // React → Express (JWT)
  { x: 140, y: 145, dx: 70, dy: 0, t: 1.0 }, // Express → Salesforce (OAuth 2.0)
  { x: 210, y: 155, dx: -70, dy: 0, t: 1.7 }, // Salesforce → Express (records)
  { x: 80, y: 178, dx: 0, dy: 56, t: 2.4 }, // Express → DB (sync)
  { x: 70, y: 234, dx: 0, dy: -56, t: 3.1 }, // DB → Express (ack)
  { x: 75, y: 122, dx: 0, dy: -56, t: 3.8 }, // Express → React (response)
];

// Maps node tones to the site's theme variables (Salesforce blue, MERN teal, muted grey).
const toneVar = { accent: '--accent-sf', data: '--accent-mern', muted: '--muted' } as const;

function Node({ n }: { n: FlowNode }) {
  const c = `rgb(var(${toneVar[n.tone]}))`;
  return (
    <g>
      <rect x={n.x} y={n.y} width={W} height={H} rx="10" fill="rgb(var(--surface))" stroke="rgb(var(--rule))" />
      {/* Highlight ring that flashes when a packet arrives */}
      {n.hitAt?.map((t) => (
        <rect
          key={t}
          x={n.x}
          y={n.y}
          width={W}
          height={H}
          rx="10"
          fill="none"
          stroke={c}
          strokeWidth="1.5"
          className="animate-hit"
          style={{ animationDelay: `${t}s`, '--rest': n.tone === 'accent' ? 0.6 : 0 } as CSSProperties}
        />
      ))}
      {/* Element tile, like the coloured icon on a Flow Builder element */}
      <rect x={n.x + 10} y={n.y + 14} width="28" height="28" rx="6" fill={c} fillOpacity="0.15" />
      <text x={n.x + 24} y={n.y + 32} textAnchor="middle" fontSize="9" fontWeight="600" fill={c} className="font-mono">
        {n.tag}
      </text>
      <text x={n.x + 48} y={n.y + 25} fontSize="13" fontWeight="600" fill="rgb(var(--text))" className="font-sans">
        {n.title}
      </text>
      <text x={n.x + 48} y={n.y + 41} fontSize="11" fill="rgb(var(--muted))" className="font-mono">
        {n.sub}
      </text>
    </g>
  );
}

function Label({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' }) {
  return (
    <text x={x} y={y} fontSize="10.5" textAnchor={anchor} fill="rgb(var(--muted))" className="font-mono">
      {children}
    </text>
  );
}

const STEPS = [
  'The React app calls the Express API with a signed JWT.',
  'Express authenticates to Salesforce with OAuth 2.0 and calls its REST or SOAP APIs.',
  'Records are synced into MongoDB or SQL for the web app.',
  'Express returns clean data. The browser never holds Salesforce credentials.',
];

export function FlowCanvas() {
  // Changing the key remounts the SVG, which restarts every CSS animation.
  // The sequence takes ~4.4s, so restarting every CYCLE_MS loops it with a short pause.
  const [run, setRun] = useState(0);
  const reduce = useReducedMotion();
  const line = 'rgb(var(--accent-mern))';

  useEffect(() => {
    if (reduce) return; // reduced motion: show the diagram still, no looping
    const id = window.setInterval(() => {
      // Skip restarts while the tab is hidden; nobody is watching.
      if (document.visibilityState === 'visible') setRun((r) => r + 1);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <figure className="glass overflow-hidden">
      <div className="border-b border-line/10 px-4 py-2.5">
        <figcaption className="text-sm font-medium">Web app to Salesforce, one request</figcaption>
      </div>

      <div className="canvas-dots px-3 py-5 sm:px-6">
        <svg key={run} viewBox="0 0 350 300" className="mx-auto block w-full max-w-[440px]" role="img" aria-labelledby="flow-desc">
          <desc id="flow-desc">
            Diagram: a React app sends a request with a JWT to a Node and Express middleware. The middleware calls Salesforce over OAuth 2.0
            using REST or SOAP, syncs records to MongoDB or SQL, and returns the response to the React app.
          </desc>
          <defs>
            <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L8 4L0 8z" fill={line} />
            </marker>
          </defs>

          {/* React ⇄ Express */}
          <line x1="70" y1="66" x2="70" y2="121" stroke={line} strokeWidth="1.25" markerEnd="url(#arrow)" />
          <line x1="80" y1="122" x2="80" y2="67" stroke={line} strokeWidth="1.25" strokeOpacity="0.5" markerEnd="url(#arrow)" />
          <Label x={88} y={98}>JWT</Label>

          {/* Express ⇄ Salesforce */}
          <line x1="140" y1="145" x2="209" y2="145" stroke={line} strokeWidth="1.25" markerEnd="url(#arrow)" />
          <line x1="210" y1="155" x2="141" y2="155" stroke={line} strokeWidth="1.25" strokeOpacity="0.5" markerEnd="url(#arrow)" />
          <Label x={175} y={136} anchor="middle">OAuth 2.0</Label>
          <Label x={175} y={170} anchor="middle">records</Label>

          {/* Express ⇄ DB */}
          <line x1="80" y1="178" x2="80" y2="233" stroke={line} strokeWidth="1.25" markerEnd="url(#arrow)" />
          <line x1="70" y1="234" x2="70" y2="179" stroke={line} strokeWidth="1.25" strokeOpacity="0.5" markerEnd="url(#arrow)" />
          <Label x={88} y={210}>sync</Label>

          {NODES.map((n) => (
            <Node key={n.id} n={n} />
          ))}

          {PACKETS.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4"
              fill="rgb(var(--accent-sf))"
              className="animate-packet"
              style={{ animationDelay: `${p.t}s`, '--dx': `${p.dx}px`, '--dy': `${p.dy}px` } as CSSProperties}
            />
          ))}
        </svg>
      </div>

      {/* The steps really are a sequence, so they're numbered. */}
      <ol className="grid gap-x-6 gap-y-2 border-t border-line/10 px-4 py-4 text-sm text-muted sm:grid-cols-2 sm:px-6">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-2">
            <span className="tabular-nums text-text">{i + 1}.</span>
            {s}
          </li>
        ))}
      </ol>
    </figure>
  );
}
