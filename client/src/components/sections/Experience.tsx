import { experience, formatMonth } from '../../data/experience';
import { SectionHeading } from '../ui/SectionHeading';

export function Experience() {
  return (
    <section id="experience" className="container-x py-12">
      <div className="poster">
        <SectionHeading title="Experience" />

        <ol className="poster-body space-y-10">
          {experience.map((r) => (
            <li key={`${r.company}-${r.startDate}`} className="grid gap-2 md:grid-cols-9 md:gap-6">
              {/* Dates in their own narrow column, like a poster's side note. */}
              <p className="text-sm text-muted md:col-span-2 md:pt-1.5">
                {formatMonth(r.startDate)} to {r.endDate ? formatMonth(r.endDate) : 'Present'}
              </p>
              <div className="md:col-span-7">
                <h3 className="text-h3">{r.role}</h3>
                <p className="text-muted">{r.company}</p>
                {r.projects && r.projects.length > 0 && <p className="mt-2">Client projects: {r.projects.join(', ')}</p>}
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted marker:text-sf">
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
