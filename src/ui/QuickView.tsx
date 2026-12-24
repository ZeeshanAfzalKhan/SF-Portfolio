import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { data } from '../data';
import { store, useStore } from '../store';
import { buildings, type BuildingDef, type BuildingKind } from '../village';
import { AboutPanel } from './panels/About';
import { AchievementsPanel } from './panels/Achievements';
import { ContactPanel } from './panels/Contact';
import { EducationPanel } from './panels/Education';
import { ExperiencePanel } from './panels/Experience';
import { SectionLevel } from './panels/parts';
import { ProjectPanel } from './panels/Project';
import { SalesforcePanel } from './panels/Salesforce';
import { TrailheadPanel } from './panels/Trailhead';
import { WebSkillsPanel } from './panels/WebSkills';

const p = data.personal;
const def = (kind: BuildingKind): BuildingDef => buildings.find((b) => b.kind === kind)!;

/** A titled part of a section (Skills: Salesforce, Web skills); the panel body's own titles go one level down. */
function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="qv-sub">
      <h3 className="qv-sub__title">{title}</h3>
      <SectionLevel.Provider value={4}>
        <div className="qv-body">{children}</div>
      </SectionLevel.Provider>
    </section>
  );
}

/** The sections, in reading order; each reuses its building's panel body. */
const SECTIONS: { id: string; title: string; body: () => ReactNode }[] = [
  { id: 'qv-about', title: 'About', body: () => <AboutPanel def={def('keep')} actions={false} /> },
  { id: 'qv-experience', title: 'Experience', body: () => <ExperiencePanel def={def('guild')} /> },
  { id: 'qv-projects', title: 'Projects', body: () => <ProjectPanel def={def('workshop')} layout="stacked" /> },
  {
    id: 'qv-skills',
    title: 'Skills',
    body: () => (
      <>
        <Sub title="Salesforce">
          <SalesforcePanel def={def('spire')} />
        </Sub>
        <Sub title="Web skills">
          <WebSkillsPanel def={def('forge')} />
        </Sub>
      </>
    ),
  },
  { id: 'qv-trailhead', title: 'Trailhead', body: () => <TrailheadPanel def={def('lookout')} /> },
  { id: 'qv-education', title: 'Education', body: () => <EducationPanel def={def('library')} /> },
  { id: 'qv-achievements', title: 'Achievements', body: () => <AchievementsPanel def={def('monument')} /> },
  { id: 'qv-contact', title: 'Contact', body: () => <ContactPanel def={def('post')} /> },
];

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Where focus goes on close when nothing outside had it on open (?quickview=1
 * mounts Quick View before the lazy splash): the splash, else the app's first control.
 */
const fallbackFocus = () =>
  document.querySelector<HTMLElement>('#root .splash') ?? document.querySelector<HTMLElement>(`#root ${FOCUSABLE}`);

/**
 * Keeps Tab inside `root` and gives Esc to `onClose`. Listens on the document in
 * the capture phase and marks Esc as handled, so the building panel's own Esc
 * (a window listener that skips handled events) never closes it as well.
 */
function useModalKeys(root: React.RefObject<HTMLElement>, onClose?: () => void) {
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      const el = root.current;
      if (!el) return;
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      const inside = el.contains(active);
      if (e.shiftKey && (!inside || active === first || active === el)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [root, onClose]);
}

/**
 * The plain-text version of everything in the village, built from the panel
 * bodies. With `onClose` it is a full-screen modal over the village or splash;
 * without it (no WebGL, or the village failed) it is the whole page. With
 * `onReload` (the village lost its WebGL context) the page offers to reload it.
 */
export function QuickView({ onClose, onReload }: { onClose?: () => void; onReload?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const overlay = onClose !== undefined;
  useModalKeys(root, onClose);

  // As a modal: take focus on open, hide the rest of the app, and give focus back on close.
  // As the page: take focus too, since it is its own scroller and Space or PageDown
  // only scroll the element that has focus.
  useEffect(() => {
    if (!overlay) {
      root.current?.focus({ preventScroll: true });
      return;
    }
    const opener = document.activeElement as HTMLElement | null;
    const app = document.getElementById('root');
    app?.setAttribute('inert', '');
    root.current?.focus({ preventScroll: true });
    return () => {
      app?.removeAttribute('inert');
      const back = opener && opener !== document.body && opener.isConnected ? opener : fallbackFocus();
      back?.focus({ preventScroll: true });
    };
  }, [overlay]);

  const content = (
    <div
      ref={root}
      className={overlay ? 'qv qv--overlay' : 'qv qv--page'}
      tabIndex={-1}
      {...(overlay ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'qv-eyebrow qv-title' } : {})}
    >
      <header className="qv-hero">
        <p id="qv-eyebrow" className="qv-hero__eyebrow">
          Quick View
        </p>
        <h1 id="qv-title" className="qv-hero__name">
          {p.name}
        </h1>
        <p className="qv-hero__role">{p.roleFraming}</p>
        {!overlay && !onReload && <p className="qv-hero__note">This browser can’t show the 3D village, so here is everything as a page.</p>}
        {!overlay && onReload && (
          <>
            <p className="qv-hero__note">The 3D village stopped, so here is everything as a page.</p>
            <button type="button" className="btn btn--go qv-hero__reload" onClick={onReload}>
              Reload the village
            </button>
          </>
        )}
      </header>
      <div className="qv-bar">
        <nav className="qv-nav" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} className="qv-nav__link" href={`#${s.id}`}>
              {s.title}
            </a>
          ))}
        </nav>
        {overlay && (
          <button type="button" className="qv-bar__btn qv-bar__close" aria-label="Close Quick View" onClick={onClose}>
            <X size={22} strokeWidth={3} aria-hidden="true" />
          </button>
        )}
      </div>
      <main className="qv-doc">
        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="qv-section" aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`} className="qv-section__title">
              {s.title}
            </h2>
            <div className="qv-body">{s.body()}</div>
          </section>
        ))}
      </main>
    </div>
  );
  // Outside #root, so making the app inert leaves the dialog usable.
  return overlay ? createPortal(content, document.body) : content;
}

const closeQuickView = () => store.set({ quickView: false });

/** Quick View as an overlay, shown while `quickView` is set (by the splash, the HUD, the panel or ?quickview=1). */
export function QuickViewLayer() {
  const open = useStore((s) => s.quickView);
  return open ? <QuickView onClose={closeQuickView} /> : null;
}
