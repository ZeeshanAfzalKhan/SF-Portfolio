import { Link } from 'react-router-dom';
import { allWork, slugify } from '../../data/projects';
import type { Project } from '../../data/types';
import { SectionHeading } from '../ui/SectionHeading';

/** One project as a full-width panel: problem, what was built, result, then links. */
function ProjectEntry({ p }: { p: Project }) {
  return (
    <li className="rounded-panel bg-surface p-6 sm:p-8">
      <div className="grid gap-6 md:grid-cols-9">
        <div className="md:col-span-3">
          <h3 className="text-h3">
            <Link to={`/projects/${slugify(p.name)}`} className="hover:text-sf hover:underline">
              {p.name}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-muted">{p.kind === 'project' ? 'Personal project' : `Case study, ${p.context}`}</p>
          <p className="mt-2 text-sm text-muted">{p.stack.join(', ')}</p>
        </div>

        <div className="md:col-span-6">
          <dl className="space-y-3">
            {p.problem && (
              <div>
                <dt className="font-bold">Problem</dt>
                <dd className="text-muted">{p.problem}</dd>
              </div>
            )}
            <div>
              <dt className="font-bold">Built</dt>
              <dd className="text-muted">{p.description}</dd>
            </div>
            {p.outcome && (
              <div>
                <dt className="font-bold">Result</dt>
                <dd className="text-muted">{p.outcome}</dd>
              </div>
            )}
          </dl>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <Link to={`/projects/${slugify(p.name)}`} className="text-sf underline">
              Full write-up
            </Link>
            {p.github && (
              <a href={p.github} target="_blank" rel="noreferrer" className="text-sf underline">
                GitHub
              </a>
            )}
            {p.liveDemo && (
              <a href={p.liveDemo} target="_blank" rel="noreferrer" className="text-sf underline">
                Live demo
              </a>
            )}
          </p>
        </div>
      </div>
    </li>
  );
}

export function Projects() {
  return (
    <section id="projects" className="container-x py-12">
      <div className="poster">
        <SectionHeading title="Projects" />
        <ul className="poster-body space-y-6">
          {allWork.map((p) => (
            <ProjectEntry key={p.name} p={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}
