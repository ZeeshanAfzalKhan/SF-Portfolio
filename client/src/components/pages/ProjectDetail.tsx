import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { findProject } from '../../data/projects';
import { Button } from '../ui/Button';
import { TagList } from '../ui/TagList';

/** Labelled block; hidden when the value is missing or blank. */
function Block({ label, value }: { label: string; value?: string }) {
  if (!value?.trim()) return null;
  return (
    <div>
      <h2 className="text-h3">{label}</h2>
      <p className="mt-2 max-w-measure text-muted">{value}</p>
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
    <article className="container-x pb-12 pt-8">
      <button type="button" onClick={goBack} className="-my-2 py-2 text-sm text-sf underline hover:text-text">
        Back to projects
      </button>

      <header className="poster mt-8">
        <div className="col-span-12 lg:col-span-9">
          <p className="text-sm text-muted">{p.kind === 'project' ? 'Personal project' : `Case study, ${p.context}`}</p>
          <h1 className="mt-2 text-h2 sm:text-h1">{p.name}</h1>
          <p className="mt-4 max-w-measure">{p.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {p.liveDemo && (
              <Button href={p.liveDemo} target="_blank" rel="noreferrer">
                Live demo
              </Button>
            )}
            {p.github && (
              <Button href={p.github} target="_blank" rel="noreferrer" variant="secondary">
                GitHub
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="poster mt-12">
        <div className="col-span-12 space-y-10 lg:col-span-8">
          <Block label="Problem" value={p.problem} />
          <Block label="Overview" value={p.overview ?? p.detail ?? p.description} />

          {p.features && p.features.length > 0 && (
            <div>
              <h2 className="text-h3">Key features</h2>
              <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {p.features.map((f) => (
                  <div key={f.title}>
                    <dt className="font-bold">{f.title}</dt>
                    <dd className="mt-1 text-muted">{f.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <Block label="Result" value={p.outcome} />
        </div>

        <aside className="col-span-12 lg:col-span-3 lg:col-start-10">
          <h2 className="text-h3">Stack</h2>
          <TagList items={p.stack} className="mt-3" />
        </aside>
      </div>
    </article>
  );
}
