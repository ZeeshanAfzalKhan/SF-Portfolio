import { Cloud, Code2, GraduationCap, MapPin, Trophy } from 'lucide-react';
import { education, formatMonth } from '../../data/experience';
import { achievements, profile } from '../../data/profile';
import { coreConcepts } from '../../data/skills';
import { isTodo } from '../../data/types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { SectionHeading } from '../ui/SectionHeading';
import { TodoNote } from '../ui/TodoNote';
import { TrailheadCard } from '../ui/TrailheadCard';

export function About() {
  return (
    <section id="about" className="py-24">
      <div className="container-x">
        <SectionHeading label="about" title="Two platforms, one engineer" />

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            {isTodo(profile.bio) ? <TodoNote text={profile.bio} /> : <p className="text-lg leading-relaxed">{profile.bio}</p>}

            {/* Dual-expertise framing, using only the skill areas in the data file. */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-sf/25 p-4">
                <Cloud className="text-sf" size={20} />
                <h3 className="mt-2 font-semibold">CRM platform</h3>
                <p className="mt-1 text-sm text-muted">Salesforce administration, Apex, LWC, SOQL/SOSL, triggers and Flows.</p>
              </div>
              <div className="rounded-lg border border-mern/25 p-4">
                <Code2 className="text-mern" size={20} />
                <h3 className="mt-2 font-semibold">Full-stack web</h3>
                <p className="mt-1 text-sm text-muted">React, Redux Toolkit, Node.js, Express, MongoDB and JWT-secured REST APIs.</p>
              </div>
            </div>

            <p className="mt-6 flex items-center gap-2 text-sm text-muted">
              <MapPin size={16} className="text-mern" /> {profile.location}
            </p>
          </Card>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card delay={0.1}>
              <h3 className="flex items-center gap-2 font-semibold">
                <GraduationCap size={18} className="text-sf" /> Education
              </h3>
              <ul className="mt-4 space-y-4">
                {education.map((e) => (
                  <li key={e.institution}>
                    <p className="font-medium">{e.degree}</p>
                    <p className="text-sm text-muted">{e.institution}</p>
                    <p className="mt-1 font-mono text-xs text-mern">
                      {e.startDate ? `${formatMonth(e.startDate)} – ` : ''}
                      {formatMonth(e.endDate)}
                      {e.score ? ` · ${e.score}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>

            <Card delay={0.2}>
              <h3 className="flex items-center gap-2 font-semibold">
                <Trophy size={18} className="text-mern" /> Achievements
              </h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted marker:text-sf">
                {achievements.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        <TrailheadCard />

        <div className="mt-8 flex flex-wrap gap-2">
          <span className="mr-1 self-center font-mono text-xs text-muted">core_cs:</span>
          {coreConcepts.map((c) => (
            <Badge key={c}>{c}</Badge>
          ))}
        </div>
      </div>
    </section>
  );
}
