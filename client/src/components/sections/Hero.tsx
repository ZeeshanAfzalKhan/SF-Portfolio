import { profile } from '../../data/profile';
import { Button } from '../ui/Button';
import { FlowCanvas } from '../ui/FlowCanvas';

/**
 * First-screen entrance, the one motion on the site: five items slide up 12px, 60ms apart,
 * 300ms each, once (done by 540ms). motion-safe only, so with reduced motion everything is
 * simply there. Content never waits on JavaScript: this is plain CSS.
 */
const rise = (i: number, className = '') => ({
  className: `motion-safe:animate-rise ${className}`.trim(),
  style: { animationDelay: `${i * 60}ms` },
});

export function Hero() {
  return (
    <section id="top" className="container-x pb-12 pt-8 md:pt-12">
      <div className="poster items-end">
        {/* The name in one text node so it copies with its spaces. */}
        <h1 {...rise(0, 'col-span-12 text-h1 sm:text-display lg:col-span-9')}>{profile.name}</h1>
        <p {...rise(1, 'col-span-12 text-base lg:col-span-3 lg:pb-2')}>
          <strong className="block font-bold">{profile.roleFraming}</strong>
          <span className="text-muted">{profile.location}</span>
        </p>
      </div>

      <div className="poster mt-8 md:mt-12">
        <div className="col-span-12 lg:col-span-4">
          <p {...rise(2, 'max-w-measure text-base')}>
            I write Apex, triggers and Lightning Web Components that automate Sales and Service Cloud for Ashiana, Fujifilm and PVR Cinemas,
            and build React and Node apps that connect to Salesforce.
          </p>
          <div {...rise(3, 'mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row')}>
            <Button href="#contact">Contact me</Button>
            <Button href={profile.links.resumeFile} variant="secondary" download="Zeeshan_Afzal_Khan_Resume.pdf">
              Download resume
            </Button>
          </div>
        </div>

        <div {...rise(4, 'col-span-12 lg:col-span-7 lg:col-start-6')}>
          <FlowCanvas />
        </div>
      </div>
    </section>
  );
}
