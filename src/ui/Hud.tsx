import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Award,
  Binoculars,
  BookOpen,
  Briefcase,
  Castle,
  Cloud,
  FileText,
  Hammer,
  Mail,
  Medal,
  Mountain,
  ScrollText,
  Star,
  Trophy,
  Wrench,
} from 'lucide-react';
import { data, initials } from '../data';
import { prefersReducedMotion, select, store, useStore } from '../store';
import { buildingById, buildings, type BuildingKind } from '../village';
import { useCountUp } from './useCountUp';

/** One icon per building kind: the dock buttons and the panel headers. */
export const DOCK_ICONS: Record<BuildingKind, LucideIcon> = {
  keep: Castle,
  guild: Briefcase,
  workshop: Wrench,
  post: Mail,
  spire: Cloud,
  lookout: Binoculars,
  monument: Trophy,
  forge: Hammer,
  library: BookOpen,
};

const t = data.trailhead;
const RESOURCES: { label: string; value: number; icon: LucideIcon; tone: string }[] = [
  { label: 'Points', value: t.points, icon: Star, tone: 'gold' },
  { label: 'Badges', value: t.badges, icon: Award, tone: 'teal' },
  { label: 'Trails', value: t.trails, icon: Mountain, tone: 'blue' },
  { label: 'Superbadges', value: t.superbadgeCount, icon: Medal, tone: 'red' },
];

const KEEP_NAME = buildingById('keep')!.name;

const HINT_MS = 6000;
/** Matches the .hud-hint opacity transition in styles.css. */
const HINT_FADE_MS = 400;
const coarsePointer = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

const formatCount = (n: number) => n.toLocaleString('en-US');

function PlayerCard() {
  return (
    <button type="button" className="hud-card" aria-describedby="hud-card-opens" onClick={() => select('keep')}>
      <span className="hud-card__shield" aria-hidden="true">
        {initials}
      </span>
      <span className="hud-card__body">
        <span className="hud-card__name">{data.personal.name}</span>
        <span className="hud-card__title">{data.personal.title}</span>
      </span>
      <span id="hud-card-opens" className="sr-only">
        Opens {KEEP_NAME}
      </span>
    </button>
  );
}

function Resource({ label, value, icon: Icon, tone, run }: (typeof RESOURCES)[number] & { run: boolean }) {
  const shown = useCountUp(value, run);
  return (
    <button type="button" className="hud-res" title="Open the Trailhead Lookout" onClick={() => select('lookout')}>
      <span className="hud-res__text">
        <span className="hud-res__value">{formatCount(shown)}</span>
        <span className="hud-res__label">{label}</span>
      </span>
      <span className={`hud-res__icon hud-res__icon--${tone}`} aria-hidden="true">
        <Icon size={18} strokeWidth={2.5} />
      </span>
    </button>
  );
}

function Resources({ run }: { run: boolean }) {
  return (
    <div className="hud-resources" role="group" aria-label="Trailhead stats">
      {RESOURCES.map((r) => (
        <Resource key={r.label} {...r} run={run} />
      ))}
    </div>
  );
}

function Dock() {
  const selected = useStore((s) => s.selected);
  const tray = useRef<HTMLDivElement>(null);

  // On phones the tray scrolls: bring the selected building's button into view.
  useEffect(() => {
    const btn = tray.current?.querySelector<HTMLElement>('.is-current');
    btn?.scrollIntoView?.({ inline: 'nearest', block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [selected]);

  return (
    <div ref={tray} className="hud-dock" role="toolbar" aria-label="Buildings">
      {buildings.map((b) => {
        const Icon = DOCK_ICONS[b.kind];
        const current = selected === b.id;
        return (
          <button
            key={b.id}
            type="button"
            className={current ? 'hud-dock__btn is-current' : 'hud-dock__btn'}
            aria-label={b.name}
            aria-current={current ? 'true' : undefined}
            onClick={() => select(b.id)}
          >
            <Icon size={24} strokeWidth={2.25} aria-hidden="true" />
            <span className="hud-dock__tip" aria-hidden="true">
              {b.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Actions() {
  return (
    <div className="hud-actions">
      <button type="button" className="btn btn--parchment" onClick={() => store.set({ quickView: true })}>
        <ScrollText size={18} strokeWidth={2.5} aria-hidden="true" />
        Quick View
      </button>
      <a className="btn btn--go" href={data.personal.links.resumeFile} target="_blank" rel="noopener noreferrer">
        <FileText size={18} strokeWidth={2.5} aria-hidden="true" />
        Resume
      </a>
    </div>
  );
}

type HintPhase = 'empty' | 'shown' | 'fading' | 'gone';

/**
 * A first-visit hint. The status region mounts empty and the text arrives in an
 * effect, so screen readers announce it; after 6 s it fades, keeping its text
 * until the fade has finished.
 */
export function Hint() {
  const [phase, setPhase] = useState<HintPhase>('empty');
  useEffect(() => {
    setPhase('shown');
    const fade = setTimeout(() => setPhase('fading'), HINT_MS);
    const clear = setTimeout(() => setPhase('gone'), HINT_MS + (prefersReducedMotion() ? 0 : HINT_FADE_MS));
    return () => {
      clearTimeout(fade);
      clearTimeout(clear);
    };
  }, []);
  const zoom = coarsePointer() ? 'Pinch to zoom' : 'Scroll to zoom';
  const hasText = phase === 'shown' || phase === 'fading';
  return (
    <div className={phase === 'shown' ? 'hud-hint' : hasText ? 'hud-hint is-hidden' : 'hud-hint is-hidden is-empty'} role="status">
      {hasText ? `Drag to explore · ${zoom} · Tap a building` : ''}
    </div>
  );
}

/**
 * The game HUD over the village: player card, Trailhead resources, a dock of
 * buildings, Quick View and Resume, and a hint toast. Shown once started.
 * Containers let pointer events through to the canvas; only controls catch them.
 */
export function Hud() {
  const started = useStore((s) => s.started);
  // A building panel is open: on wide screens the HUD shrinks to the left of the drawer (styles.css).
  const panelOpen = useStore((s) => buildingById(s.selected) !== null);
  if (!started) return null;
  return (
    <div className={panelOpen ? 'hud has-panel' : 'hud'}>
      <div className="hud-top">
        <PlayerCard />
        <Resources run={started} />
      </div>
      <Hint />
      <div className="hud-bottom">
        <Dock />
        <Actions />
      </div>
    </div>
  );
}
