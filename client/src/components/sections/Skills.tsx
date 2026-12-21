import { integrationSkills, skillGroups } from '../../data/skills';
import { OrbitDrawing } from '../ui/OrbitDrawing';
import { SectionHeading } from '../ui/SectionHeading';
import { TagList } from '../ui/TagList';

const tone = { salesforce: 'text-sf', mern: 'text-mern', foundations: 'text-text' } as const;

export function Skills() {
  return (
    <section id="skills" className="container-x py-12">
      <div className="poster">
        <SectionHeading title="Skills" />

        <div className="poster-body space-y-10">
          {skillGroups.map((g) => (
            <div key={g.id}>
              <h3 className={`text-h3 ${tone[g.id as keyof typeof tone]}`}>{g.title}</h3>
              <p className="mt-1 text-muted">{g.description}</p>
              <TagList items={g.skills} className="mt-3" />
            </div>
          ))}

          {/* Integration: the drawing sits beside the two skills it names. */}
          <div>
            <h3 className="text-h3">Cross-platform integration</h3>
            <div className="mt-4 grid items-center gap-8 lg:grid-cols-2">
              <OrbitDrawing top={integrationSkills[0].title} bottom={integrationSkills[1].title} />
              <dl className="space-y-4">
                {integrationSkills.map((s) => (
                  <div key={s.title}>
                    <dt className="font-bold">{s.title}</dt>
                    <dd className="mt-1 text-muted">{s.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
