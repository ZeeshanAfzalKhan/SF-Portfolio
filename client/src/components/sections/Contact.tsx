import { Github, Linkedin, Mail, Mountain, PenLine, Phone, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { profile } from '../../data/profile';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SectionHeading } from '../ui/SectionHeading';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string };

// In dev, Vite proxies /api to the Express server. In production set VITE_API_URL
// to the deployed backend origin (e.g. https://your-api.onrender.com).
const API_BASE = import.meta.env.VITE_API_URL ?? '';

const mailtoHref = (name: string, message: string) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio enquiry from ${name || 'a visitor'}`)}&body=${encodeURIComponent(message)}`;

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', company: '' });
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const update = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        // Allows for a sleeping free-tier server waking up (~50s), but never hangs forever.
        signal: AbortSignal.timeout(75_000),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong.');
      setStatus({ kind: 'sent' });
      setForm({ name: '', email: '', message: '', company: '' });
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'TimeoutError';
      setStatus({
        kind: 'error',
        message: timedOut ? 'The server took too long to respond.' : err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  }

  const input =
    'w-full rounded-md border border-line/15 bg-bg/60 px-3 py-2.5 text-sm placeholder:text-muted/70 focus:border-sf focus:outline-none focus:ring-1 focus:ring-sf';

  const links = [
    { href: `mailto:${profile.email}`, label: profile.email, icon: Mail },
    { href: `tel:${profile.phone.replace(/\s/g, '')}`, label: profile.phone, icon: Phone },
    { href: profile.links.github, label: 'GitHub', icon: Github },
    { href: profile.links.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: profile.links.trailhead, label: 'Trailhead', icon: Mountain },
    { href: profile.links.devto, label: 'DEV.to', icon: PenLine },
  ];

  return (
    <section id="contact" className="py-24">
      <div className="container-x">
        <SectionHeading label="contact" title="Get in touch" intro="Send a message and it lands straight in my inbox." />
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-mono text-xs text-muted">name</span>
                  <input className={input} required maxLength={100} value={form.name} onChange={update('name')} autoComplete="name" />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-mono text-xs text-muted">email</span>
                  <input className={input} type="email" required maxLength={200} value={form.email} onChange={update('email')} autoComplete="email" />
                </label>
              </div>
              <label className="block text-sm">
                <span className="mb-1 block font-mono text-xs text-muted">message</span>
                <textarea className={`${input} min-h-[140px]`} required minLength={10} maxLength={5000} value={form.message} onChange={update('message')} />
              </label>
              {/* Honeypot: hidden from people, often filled by bots; the server drops these. */}
              <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden value={form.company} onChange={update('company')} />

              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" disabled={status.kind === 'sending'}>
                  <Send size={16} /> {status.kind === 'sending' ? 'Sending…' : 'Send message'}
                </Button>
                <p role="status" className="text-sm">
                  {status.kind === 'sent' && <span className="text-mern">Thanks, your message was sent.</span>}
                  {status.kind === 'error' && (
                    <span className="text-red-500 dark:text-red-400">
                      {status.message}{' '}
                      <a className="underline" href={mailtoHref(form.name, form.message)}>
                        Send by email instead
                      </a>
                    </span>
                  )}
                </p>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-2" delay={0.1}>
            <ul className="space-y-4">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-text"
                  >
                    <span className="rounded-md border border-line/10 p-2">
                      <l.icon size={16} className="text-sf" />
                    </span>
                    <span className="break-all">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </section>
  );
}
