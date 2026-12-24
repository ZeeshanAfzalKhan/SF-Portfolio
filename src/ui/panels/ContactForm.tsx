import { useId, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { data } from '../../data';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string };
const EMPTY = { name: '', email: '', message: '', company: '' };

const mailtoHref = (name: string, message: string) =>
  `mailto:${data.personal.email}?subject=${encodeURIComponent(`Portfolio enquiry from ${name || 'a visitor'}`)}&body=${encodeURIComponent(message)}`;

/**
 * Sends a message through the Netlify Function at /api/contact (netlify/functions/contact.ts),
 * which emails it with Resend. On any failure it offers the same message by email instead.
 */
export function ContactForm() {
  const id = useId();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const update = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(20_000), // never leave the form stuck on "Sending"
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong.');
      setStatus({ kind: 'sent' });
      setForm(EMPTY);
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'TimeoutError';
      setStatus({
        kind: 'error',
        message: timedOut ? 'The server took too long to respond.' : err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  }

  return (
    <form className="pnl-form" onSubmit={onSubmit}>
      <div className="pnl-form__pair">
        <label className="pnl-field" htmlFor={`${id}-name`}>
          <span className="pnl-field__label">Name</span>
          <input id={`${id}-name`} className="pnl-field__input" required maxLength={100} autoComplete="name" value={form.name} onChange={update('name')} />
        </label>
        <label className="pnl-field" htmlFor={`${id}-email`}>
          <span className="pnl-field__label">Email</span>
          <input id={`${id}-email`} className="pnl-field__input" type="email" required maxLength={200} autoComplete="email" value={form.email} onChange={update('email')} />
        </label>
      </div>
      <label className="pnl-field" htmlFor={`${id}-message`}>
        <span className="pnl-field__label">Message</span>
        <textarea id={`${id}-message`} className="pnl-field__input pnl-field__input--area" required minLength={10} maxLength={5000} value={form.message} onChange={update('message')} />
      </label>
      {/* Honeypot: hidden from people, often filled by bots; the server drops these. */}
      <input className="pnl-form__trap" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={update('company')} />
      <div className="pnl-form__row">
        <button type="submit" className="btn btn--go pnl-form__send" disabled={status.kind === 'sending'}>
          <Send size={16} strokeWidth={2.5} aria-hidden="true" />
          {status.kind === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p className="pnl-form__status" role="status">
          {status.kind === 'sent' && <span className="is-ok">Thanks, your message was sent.</span>}
          {status.kind === 'error' && (
            <span className="is-error">
              {status.message} <a href={mailtoHref(form.name, form.message)}>Send by email instead</a>
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
