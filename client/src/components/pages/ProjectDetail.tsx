import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { findProject } from '../../data/projects';
import { isTodo } from '../../data/types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { TodoNote } from '../ui/TodoNote';

/** Labelled block; TODO values render as visible placeholders. */
function Block({ label, value }: { label: string; value?: string }) {
  if (value === undefined) return null;
  return (
    <div>
      <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-mern">{label}</h2>
      {isTodo(value) ? <TodoNote text={value} /> : <p className="leading-relaxed text-muted">{value}</p>}
    </div>
  );
}

export function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const p = findProject(slug);

  // Start at the top of the page, not wherever the home page was scrolled to.
  // (Block body on purpose: React treats a returned value as a cleanup function.)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!p) return <Navigate to="/" replace />;

  // Back returns to the Projects section of the home page (Home scrolls there via state).
  const goBack = () => navigate('/', { state: { scrollTo: 'projects' } });

  return (
    <article className="container-x max-w-4xl animate-fade-up pb-24 pt-28">
      <button
        type="button"
        onClick={goBack}
        className="-my-2 inline-flex items-center gap-2 py-2 font-mono text-sm text-muted transition-colors hover:text-sf"
      >
        <ArrowLeft size={16} /> back to projects
      </button>

      <header className="mt-8">
        <Badge tone={p.kind === 'project' ? 'mern' : 'sf'}>{p.kind === 'project' ? 'project' : 'case study'}</Badge>
        <h1 className="mt-4 text-3xl font-bold sm:text-5xl">{p.name}</h1>
        {p.context && <p className="mt-2 font-mono text-sm text-sf">{p.context}</p>}
        <p className="mt-4 text-lg text-muted">{p.description}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {p.github && (
            <Button href={p.github} target="_blank" rel="noreferrer" variant="ghost">
              <Github size={16} /> GitHub
            </Button>
          )}
          {p.liveDemo && !isTodo(p.liveDemo) ? (
            <Button href={p.liveDemo} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Live demo
            </Button>
          ) : (
            p.liveDemo !== undefined && <Badge tone="todo">live demo: TODO</Badge>
          )}
        </div>
      </header>

      <div className="mt-8 h-px bg-accent opacity-60" aria-hidden />

      <div className="mt-10 grid gap-10 md:grid-cols-3">
        <div className="space-y-8 md:col-span-2">
          <Block label="problem" value={p.problem} />
          <Block label="overview" value={p.overview ?? p.detail ?? p.description} />

          {p.features && p.features.length > 0 && (
            <div>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-mern">key features</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f.title} className="glass p-4">
                    <p className="font-medium">{f.title}</p>
                    <p className="mt-1 text-sm text-muted">{f.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Block label="outcome" value={p.outcome} />
        </div>

        <aside>
          <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-mern">tech stack</h2>
          <ul className="flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <li key={s}>
                <Badge tone="sf">{s}</Badge>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}
