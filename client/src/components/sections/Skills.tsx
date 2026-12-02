import { motion, useReducedMotion } from 'framer-motion';
import { Cloud, Code2, Network, Wrench } from 'lucide-react';
import { integrationSkills, skillGroups } from '../../data/skills';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { SectionHeading } from '../ui/SectionHeading';

const icons = { salesforce: Cloud, mern: Code2, foundations: Wrench } as const;
const tones = { salesforce: 'sf', mern: 'mern', foundations: 'default' } as const;

const tagVariants = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export function Skills() {
  const reduce = useReducedMotion();
  return (
    <section id="skills" className="py-24">
      <div className="container-x">
        <SectionHeading label="skills" title="The stack" intro="Grouped by platform. Every tag here comes from hands-on work or projects." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => {
            const Icon = icons[g.id as keyof typeof icons];
            const tone = tones[g.id as keyof typeof tones];
            return (
              <Card key={g.id} delay={i * 0.1}>
                <div className="flex items-center gap-3">
                  <span className="rounded-md border border-line/10 p-2">
                    <Icon size={18} className={tone === 'sf' ? 'text-sf' : tone === 'mern' ? 'text-mern' : 'text-muted'} />
                  </span>
                  <h3 className="text-lg font-semibold">{g.title}</h3>
                </div>
                <p className="mt-2 text-sm text-muted">{g.description}</p>
                {/* Tags pop in one after another when the card scrolls into view. */}
                <motion.ul
                  className="mt-5 flex flex-wrap gap-2"
                  initial={reduce ? false : 'hidden'}
                  whileInView="show"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={{ show: { transition: { staggerChildren: 0.03, delayChildren: 0.15 + i * 0.1 } } }}
                >
                  {g.skills.map((s) => (
                    <motion.li key={s} variants={tagVariants}>
                      <Badge tone={tone}>{s}</Badge>
                    </motion.li>
                  ))}
                </motion.ul>
              </Card>
            );
          })}
        </div>

        {/* Integration panel: full width, since each item carries a description. */}
        <Card className="mt-6" delay={0.2}>
          <div className="flex items-center gap-3">
            <span className="rounded-md border border-line/10 p-2">
              <Network size={18} className="text-sf" />
            </span>
            <h3 className="text-lg font-semibold">
              Cross-Platform <span className="text-gradient">Integration</span>
            </h3>
          </div>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {integrationSkills.map((s) => (
              <li key={s.title} className="rounded-lg border border-line/10 bg-bg/40 p-4">
                <p className="font-mono text-sm text-sf">{s.title}</p>
                <p className="mt-2 text-sm text-muted">{s.description}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
