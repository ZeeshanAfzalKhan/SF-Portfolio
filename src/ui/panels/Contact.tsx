import { useEffect, useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail, MapPin, Newspaper } from 'lucide-react';
import { data } from '../../data';
import type { BuildingDef } from '../../village';
import { ContactForm } from './ContactForm';
import { LinkPill, Section } from './parts';

const p = data.personal;
const [local, domain] = p.email.split('@');
/** How long "Copied" stays up. */
const STATUS_MS = 2500;

type CopyState = 'idle' | 'copied' | 'failed';

/** Messenger Post: a message form, email (mailto and copy), profiles and location. Never the phone number. */
export function ContactPanel(_: { def: BuildingDef }) {
  const [copy, setCopy] = useState<CopyState>('idle');

  useEffect(() => {
    if (copy === 'idle') return;
    const t = setTimeout(() => setCopy('idle'), STATUS_MS);
    return () => clearTimeout(t);
  }, [copy]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(p.email);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  return (
    <>
      <p className="pnl-text">Send a message and it lands straight in my inbox.</p>
      <ContactForm />
      <Section title="Email">
        <div className="pnl-mail">
          <Mail className="pnl-mail__icon" size={22} strokeWidth={2.5} aria-hidden="true" />
          {/* On a narrow sheet, wrap after the @ rather than mid-word; the label keeps the name whole. */}
          <a className="pnl-mail__addr" href={`mailto:${p.email}`} aria-label={p.email}>
            {local}@<wbr />
            {domain}
          </a>
          <div className="pnl-mail__row">
            <button type="button" className="btn btn--parchment pnl-mail__copy" onClick={copyEmail}>
              {copy === 'copied' ? (
                <Check size={16} strokeWidth={3} aria-hidden="true" />
              ) : (
                <Copy size={16} strokeWidth={2.5} aria-hidden="true" />
              )}
              Copy email
            </button>
            <span className="pnl-mail__status" role="status">
              {copy === 'copied' ? 'Copied' : copy === 'failed' ? 'Couldn’t copy. Select the address instead.' : ''}
            </span>
          </div>
        </div>
      </Section>
      <Section title="Profiles">
        <div className="pnl-links">
          <LinkPill href={p.links.linkedin} icon={Linkedin}>LinkedIn</LinkPill>
          <LinkPill href={p.links.github} icon={Github}>GitHub</LinkPill>
          <LinkPill href={p.links.devto} icon={Newspaper}>dev.to</LinkPill>
        </div>
      </Section>
      <p className="pnl-meta">
        <MapPin size={15} strokeWidth={2.5} aria-hidden="true" />
        {p.location}
      </p>
    </>
  );
}
