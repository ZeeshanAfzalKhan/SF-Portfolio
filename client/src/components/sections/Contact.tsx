import { useState, type FormEvent } from 'react';
import { profile } from '../../data/profile';
import { Button } from '../ui/Button';
import { SectionHeading } from '../ui/SectionHeading';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string };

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
      // Same-origin call to the Netlify Function (see netlify/functions/contact.ts).
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(20_000), // never leave the form stuck on "Sending"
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

  // Fields keep a visible outline (3:1 against the panel) so they read as controls.
  const input =
    'w-full rounded-control border border-field bg-bg px-3 py-2.5 text-base text-text focus:border-sf focus:outline-none focus:ring-2 focus:ring-sf';

  const links = [
    { href: `mailto:${profile.email}`, label: profile.email },
    { href: profile.links.github, label: 'GitHub' },
    { href: profile.links.linkedin, label: 'LinkedIn' },
    { href: profile.links.trailhead, label: 'Trailhead' },
    { href: profile.links.devto, label: 'DEV.to' },
  ];

  return (
    <section id="contact" className="container-x py-12">
      <div className="poster">
        <SectionHeading title="Contact" />

        <div className="poster-body grid gap-8 lg:grid-cols-9">
          <form onSubmit={onSubmit} className="space-y-4 rounded-panel bg-surface p-6 sm:p-8 lg:col-span-5">
            <p className="text-muted">Send a message and it lands straight in my inbox.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-bold">Name</span>
                <input className={input} required maxLength={100} value={form.name} onChange={update('name')} autoComplete="name" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-bold">Email</span>
                <input className={input} type="email" required maxLength={200} value={form.email} onChange={update('email')} autoComplete="email" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-bold">Message</span>
              <textarea className={`${input} min-h-[140px]`} required minLength={10} maxLength={5000} value={form.message} onChange={update('message')} />
            </label>
            {/* Honeypot: hidden from people, often filled by bots; the server drops these. */}
            <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden value={form.company} onChange={update('company')} />

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" disabled={status.kind === 'sending'}>
                {status.kind === 'sending' ? 'Sending' : 'Send message'}
              </Button>
              <p role="status" className="text-sm">
                {status.kind === 'sent' && <span className="text-mern">Thanks, your message was sent.</span>}
                {status.kind === 'error' && (
                  <span className="text-error">
                    {status.message}{' '}
                    <a className="underline" href={mailtoHref(form.name, form.message)}>
                      Send by email instead
                    </a>
                  </span>
                )}
              </p>
            </div>
          </form>

          <ul className="space-y-3 lg:col-span-4">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target={l.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="text-sf underline [overflow-wrap:anywhere] hover:text-text"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
