import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { allWork, slugify } from '../../data/projects';
import { isTodo, type Project } from '../../data/types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { SectionHeading } from '../ui/SectionHeading';
import { TodoNote } from '../ui/TodoNote';

function ProjectCard({ p, i }: { p: Project; i: number }) {
  if (p.comingSoon) {
    return (
      <Card delay={i * 0.08} className="flex flex-col border-dashed opacity-90">
        <div className="flex items-center justify-between gap-2">
          <Badge>case study</Badge>
          <Badge tone="todo">coming soon</Badge>
        </div>
        <h3 className="mt-4 text-xl font-semibold">{p.name}</h3>
        <p className="mt-2 text-sm text-muted">{p.description}</p>
        {p.todo && (
          <div className="mt-4">
            <TodoNote text={p.todo} />
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card delay={i * 0.08} className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <Badge tone={p.kind === 'project' ? 'mern' : 'sf'}>{p.kind === 'project' ? 'project' : 'case study'}</Badge>
        <div className="flex gap-4">
          {p.github && (
            <a href={p.github} target="_blank" rel="noreferrer" aria-label={`${p.name} on GitHub`} className="-m-2 p-2 text-muted hover:text-text">
              <Github size={18} />
            </a>
          )}
          {p.liveDemo && !isTodo(p.liveDemo) && (
            <a href={p.liveDemo} target="_blank" rel="noreferrer" aria-label={`${p.name} live demo`} className="-m-2 p-2 text-muted hover:text-text">
              <ExternalLink size={18} />
            </a>
          )}
        </div>
      </div>

      <h3 className="mt-4 text-xl font-semibold">{p.name}</h3>
      {p.context && <p className="mt-1 font-mono text-xs text-sf">{p.context}</p>}
      <p className="mt-2 line-clamp-3 text-sm text-muted">{p.description}</p>

      {/* Show only the first few tags here; the full stack is on the detail page. */}
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {p.stack.slice(0, 5).map((s) => (
          <li key={s}>
            <Badge>{s}</Badge>
          </li>
        ))}
        {p.stack.length > 5 && (
          <li>
            <Badge>+{p.stack.length - 5}</Badge>
          </li>
        )}
      </ul>

      <Link
        to={`/projects/${slugify(p.name)}`}
        className="-mb-2 mt-auto inline-flex items-center gap-1 self-start py-2 pt-5 font-mono text-xs text-sf hover:underline"
      >
        view details <ArrowRight size={14} />
      </Link>
    </Card>
  );
}

export function Projects() {
  return (
    <section id="projects" className="py-24">
      <div className="container-x">
        <SectionHeading label="projects" title="Projects & case studies" intro="Full-stack builds and Salesforce work. Open a project for the full write-up." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {allWork.map((p, i) => (
            <ProjectCard key={p.name} p={p} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
