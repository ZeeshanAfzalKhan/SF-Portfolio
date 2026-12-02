import { experience, formatMonth } from '../../data/experience';
import { isTodo } from '../../data/types';
import { Badge } from '../ui/Badge';
import { SectionHeading } from '../ui/SectionHeading';
import { Timeline, type TimelineItem } from '../ui/Timeline';
import { TodoNote } from '../ui/TodoNote';

export function Experience() {
  const items: TimelineItem[] = experience.map((r) => ({
    key: `${r.company}-${r.startDate}`,
    period: `${formatMonth(r.startDate)} – ${r.endDate ? formatMonth(r.endDate) : 'Present'}`,
    title: r.role,
    subtitle: r.company,
    body: (
      <>
        {r.projects && r.projects.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted">projects:</span>
            {r.projects.map((name) => (
              <Badge key={name} tone="sf">
                {name}
              </Badge>
            ))}
          </div>
        )}
        <ul className="list-disc space-y-1.5 pl-5 marker:text-sf">
          {r.bullets.map((b) =>
            isTodo(b) ? (
              <li key={b} className="-ml-5 list-none">
                <TodoNote text={b} />
              </li>
            ) : (
              <li key={b}>{b}</li>
            ),
          )}
        </ul>
      </>
    ),
  }));

  return (
    <section id="experience" className="py-24">
      <div className="container-x">
        <SectionHeading label="experience" title="Where I've worked" />
        <div className="glass max-w-3xl p-6 sm:p-8">
          <Timeline items={items} />
        </div>
      </div>
    </section>
  );
}
