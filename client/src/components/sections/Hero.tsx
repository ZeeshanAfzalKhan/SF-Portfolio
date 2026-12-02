import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Download, Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { profile } from '../../data/profile';
import { isTodo } from '../../data/types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FlowCanvas } from '../ui/FlowCanvas';

const WORDS = ['Apex.', 'React.', 'Node.js.', 'Flows.'];

/**
 * Types each word out, pauses, deletes it, then moves to the next.
 * With reduced motion it simply swaps whole words every few seconds.
 */
function useTypewriter(words: string[], reduce: boolean) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(reduce ? words[0] : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index % words.length];
    if (reduce) {
      const t = setTimeout(() => setIndex((i) => i + 1), 2500);
      setText(word);
      return () => clearTimeout(t);
    }
    let delay = deleting ? 45 : 90;
    if (!deleting && text === word) delay = 1400; // hold the full word
    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => i + 1);
      } else setText(word.slice(0, text.length + (deleting ? -1 : 1)));
    }, delay);
    return () => clearTimeout(t);
  }, [text, deleting, index, words, reduce]);

  return text;
}

/**
 * Staggered entrance: each hero line fades up slightly after the previous one.
 * Pure CSS (animate-fade-up), so content always ends visible; reduced-motion users get no movement.
 */
const rise = (i: number, className = '') => ({
  className: `animate-fade-up ${className}`.trim(),
  style: { animationDelay: `${i * 90}ms` },
});

export function Hero() {
  const reduce = !!useReducedMotion();
  const word = useTypewriter(WORDS, reduce);
  const hasResume = !isTodo(profile.links.resumeFile);

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pt-16">
      {/* Soft glows: radial gradients (not blurred circles) so they fade smoothly instead of looking clipped. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute left-[-10%] top-[-10%] h-[70%] w-[60%] animate-mesh bg-[radial-gradient(closest-side,rgb(var(--accent-sf)/var(--glow)),transparent)]" />
        <div className="absolute bottom-[-15%] right-[-5%] h-[70%] w-[55%] animate-mesh bg-[radial-gradient(closest-side,rgb(var(--accent-mern)/var(--glow)),transparent)] [animation-delay:-9s]" />
        <div className="dot-grid absolute inset-0" />
      </div>

      {/* Text on the left; the integration Flow canvas on the right (below the text on smaller screens). */}
      <div className="container-x relative grid items-center gap-12 py-12 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-14">
        <div className="max-w-3xl">
          <div {...rise(0)}>
            <Badge tone="mern">
              <span className="h-1.5 w-1.5 rounded-full bg-mern" aria-hidden /> {profile.location}
            </Badge>
          </div>

          <h1 {...rise(1, 'mt-6 text-4xl font-bold leading-tight sm:text-6xl')}>{profile.name}</h1>
          <p {...rise(2, 'mt-3 text-xl font-medium sm:text-2xl')}>
            <span className="text-gradient">{profile.roleFraming}</span>
          </p>
          <p {...rise(3, 'mt-5 max-w-xl text-muted')}>
            Building on the Salesforce platform and across the MERN stack, from Apex and LWC to React and Node.js.
          </p>

          {/* Terminal-style tagline. aria-live is off so screen readers aren't spammed per keystroke. */}
          <p {...rise(4, 'mt-8 font-mono text-sm sm:text-base')} aria-label="I build with Apex, React, Node.js and Flows">
            <span className="text-mern">$</span> <span className="text-muted">building with</span>{' '}
            <span className="text-sf">{word}</span>
            <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-sf" aria-hidden />
          </p>

          {/* Phones: full-width stacked buttons with the view link centred below. sm and up: one row. */}
          <div {...rise(5, 'mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center')}>
            <Button href="#projects" className="w-full sm:w-auto">
              View Projects <ArrowRight size={16} />
            </Button>
            {hasResume ? (
              <>
                <Button href={profile.links.resumeFile} variant="ghost" download="Zeeshan_Afzal_Khan_Resume.pdf" className="w-full sm:w-auto">
                  <Download size={16} /> Download Resume
                </Button>
                {/* Secondary, low-emphasis link: opens the PDF in the browser's viewer. */}
                <a
                  href={profile.links.resumeFile}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 self-center py-2 font-mono text-xs text-muted transition-colors hover:text-sf sm:self-auto"
                >
                  <Eye size={14} /> view resume
                </a>
              </>
            ) : (
              // TODO: add resume PDF and set personal.links.resumeFile in portfolio_data.json
              <Button variant="ghost" disabled title="TODO: resume PDF not added yet" className="w-full sm:w-auto">
                <Download size={16} /> Download Resume
                <Badge tone="todo">TODO</Badge>
              </Button>
            )}
          </div>
        </div>

        <div {...rise(6)}>
          <FlowCanvas />
        </div>
      </div>
    </section>
  );
}
