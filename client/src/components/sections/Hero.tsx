import { ArrowRight, Download } from 'lucide-react';
import { profile } from '../../data/profile';
import { Button } from '../ui/Button';
import { FlowCanvas } from '../ui/FlowCanvas';

/**
 * Staggered entrance: each hero line fades up slightly after the previous one.
 * Pure CSS (animate-fade-up), so content always ends visible; reduced-motion users get no movement.
 */
const rise = (i: number, className = '') => ({
  className: `animate-fade-up ${className}`.trim(),
  style: { animationDelay: `${i * 90}ms` },
});

export function Hero() {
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
          <h1 {...rise(0, 'text-4xl font-bold leading-tight sm:text-6xl')}>{profile.name}</h1>
          <p {...rise(1, 'mt-3 text-xl font-medium sm:text-2xl')}>
            <span className="text-gradient">{profile.roleFraming}</span>
          </p>
          <p {...rise(2, 'mt-5 max-w-xl text-muted')}>
            Building on the Salesforce platform and across the MERN stack, from Apex and LWC to React and Node.js.
          </p>

          <p {...rise(3, 'mt-6 font-mono text-sm text-muted')}>
            Apex · LWC · Flows · React · Node.js · MongoDB
          </p>

          {/* Phones: full-width stacked buttons. sm and up: one row. */}
          <div {...rise(4, 'mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center')}>
            <Button href="#projects" className="w-full sm:w-auto">
              View Projects <ArrowRight size={16} />
            </Button>
            <Button href={profile.links.resumeFile} variant="ghost" download="Zeeshan_Afzal_Khan_Resume.pdf" className="w-full sm:w-auto">
              <Download size={16} /> Download Resume
            </Button>
          </div>
        </div>

        <div {...rise(5)}>
          <FlowCanvas />
        </div>
      </div>
    </section>
  );
}
