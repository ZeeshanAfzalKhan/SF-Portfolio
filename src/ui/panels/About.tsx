import { Briefcase, FileText, Github, Linkedin, MapPin, Mountain, Newspaper } from 'lucide-react';
import { data } from '../../data';
import { select } from '../../store';
import type { BuildingDef } from '../../village';
import { Chips } from '../Chips';
import { LinkPill, Section } from './parts';

const p = data.personal;
const clients = data.experience[0]?.projects ?? [];

/**
 * The Keep: who I am, what I work on now, where to find me, and the way on to projects and contact.
 * Quick View leaves out the two buttons, which select buildings in the village.
 */
export function AboutPanel({ actions = true }: { def: BuildingDef; actions?: boolean }) {
  return (
    <>
      <div className="pnl-hero">
        <p className="pnl-hero__name">{p.name}</p>
        <p className="pnl-hero__role">{p.roleFraming}</p>
        <p className="pnl-meta">
          <MapPin size={15} strokeWidth={2.5} aria-hidden="true" />
          {p.location}
        </p>
      </div>
      <p className="pnl-text">{p.bio}</p>
      {clients.length > 0 && (
        <Section title="Current client projects" icon={Briefcase}>
          <Chips items={clients} tone="sf" label="Current client projects" />
        </Section>
      )}
      <Section title="Find me">
        <div className="pnl-links">
          <LinkPill href={p.links.github} icon={Github}>GitHub</LinkPill>
          <LinkPill href={p.links.linkedin} icon={Linkedin}>LinkedIn</LinkPill>
          <LinkPill href={p.links.devto} icon={Newspaper}>dev.to</LinkPill>
          <LinkPill href={p.links.trailhead} icon={Mountain}>Trailhead</LinkPill>
          <LinkPill href={p.links.resumeFile} icon={FileText}>Resume</LinkPill>
        </div>
      </Section>
      {actions && (
        <div className="pnl-actions">
          <button type="button" className="btn btn--go" onClick={() => select('workshop')}>
            See projects
          </button>
          <button type="button" className="btn btn--parchment" onClick={() => select('post')}>
            Get in touch
          </button>
        </div>
      )}
    </>
  );
}
