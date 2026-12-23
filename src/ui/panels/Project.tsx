import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ExternalLink, Flag, Github, Lightbulb, ListChecks, Target } from 'lucide-react';
import { data, shortProjectName, type Project } from '../../data';
import type { BuildingDef } from '../../village';
import { Chips } from '../Chips';
import { LinkPill, Section, SectionLevel } from './parts';

function ProjectBody({ project }: { project: Project }) {
  const { github, liveDemo, problem, outcome, overview, features } = project;
  return (
    <>
      <h3 className="pnl-project__name">{project.name}</h3>
      <Chips items={project.stack} tone="teal" label="Tech stack" />
      <p className="pnl-text">{project.description}</p>
      {(github || liveDemo) && (
        <div className="pnl-links">
          {github && <LinkPill href={github} icon={Github}>GitHub</LinkPill>}
          {liveDemo && <LinkPill href={liveDemo} icon={ExternalLink}>Live demo</LinkPill>}
        </div>
      )}
      {problem && (
        <Section title="Problem" icon={Target}>
          <p className="pnl-text">{problem}</p>
        </Section>
      )}
      {outcome && (
        <Section title="Outcome" icon={Flag}>
          <p className="pnl-text">{outcome}</p>
        </Section>
      )}
      {overview && (
        <Section title="Overview" icon={Lightbulb}>
          <p className="pnl-text">{overview}</p>
        </Section>
      )}
      {features && features.length > 0 && (
        <Section title="Features" icon={ListChecks}>
          <ul className="pnl-features">
            {features.map((f) => (
              <li key={f.title} className="pnl-feature">
                <span className="pnl-feature__title">{f.title}</span>
                <span className="pnl-feature__text">{f.description}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

const KEYS: Record<string, (active: number, n: number) => number> = {
  ArrowRight: (a) => a + 1,
  ArrowLeft: (a) => a - 1,
  Home: () => 0,
  End: (_, n) => n - 1,
};

/**
 * Project Workshop (A17): every project in one panel. In the panel they are tabs;
 * Quick View, the plain-text version, asks for them stacked and all expanded.
 */
export function ProjectPanel({ layout = 'tabs' }: { def: BuildingDef; layout?: 'tabs' | 'stacked' }) {
  return layout === 'stacked' ? <ProjectStack /> : <ProjectTabs />;
}

/** Every project in full, one after another; their sections are h4 under each h3 name. */
function ProjectStack() {
  return (
    <SectionLevel.Provider value={4}>
      <ul className="pnl-stack">
        {data.projects.map((p) => (
          <li key={p.name} className="pnl-project">
            <ProjectBody project={p} />
          </li>
        ))}
      </ul>
    </SectionLevel.Provider>
  );
}

/** One tab per project, titled with the short name. Arrow keys, Home and End move between the tabs. */
function ProjectTabs() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const n = data.projects.length;

  const onKeyDown = (e: KeyboardEvent) => {
    const move = KEYS[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (move(active, n) + n) % n;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className="pnl-tabs" role="tablist" aria-label="Projects" onKeyDown={onKeyDown}>
        {data.projects.map((p, i) => (
          <button
            key={p.name}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            className="pnl-tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {shortProjectName(p.name)}
          </button>
        ))}
      </div>
      <div className="pnl-project" role="tabpanel" tabIndex={0} id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        <ProjectBody key={active} project={data.projects[active]} />
      </div>
    </>
  );
}
