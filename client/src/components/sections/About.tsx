import { education, formatMonth } from '../../data/experience';
import { achievements, profile } from '../../data/profile';
import { coreConcepts } from '../../data/skills';
import { SectionHeading } from '../ui/SectionHeading';
import { TagList } from '../ui/TagList';
import { TrailheadCard } from '../ui/TrailheadCard';

export function About() {
  return (
    <section id="about" className="container-x py-12">
      <div className="poster">
        <SectionHeading title="About" />

        <div className="poster-body space-y-10">
          <p className="max-w-measure">{profile.bio}</p>

          {/* The two platforms, using only the skill areas in the data file. */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-h3 text-sf">CRM platform</h3>
              <p className="mt-2 text-muted">Salesforce administration, Apex, LWC, SOQL/SOSL, triggers and Flows.</p>
            </div>
            <div>
              <h3 className="text-h3 text-mern">Full-stack web</h3>
              <p className="mt-2 text-muted">React, Redux Toolkit, Node.js, Express, MongoDB and JWT-secured REST APIs.</p>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2">
            <div>
              <h3 className="text-h3">Education</h3>
              <ul className="mt-3 space-y-4">
                {education.map((e) => (
                  <li key={e.institution}>
                    <p className="font-bold">{e.degree}</p>
                    <p className="text-muted">{e.institution}</p>
                    <p className="text-sm text-muted">
                      {e.startDate ? `${formatMonth(e.startDate)} to ` : ''}
                      {formatMonth(e.endDate)}
                      {e.score ? `, ${e.score}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-h3">Achievements</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-muted marker:text-sf">
                {achievements.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          <TrailheadCard />

          <div>
            <h3 className="text-h3">Core CS</h3>
            <TagList items={coreConcepts} className="mt-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
