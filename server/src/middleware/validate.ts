import type { NextFunction, Request, Response } from 'express';

export interface ContactBody {
  name: string;
  email: string;
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and normalises the contact payload. On success the cleaned values
 * are put on res.locals.contact; on failure it responds 400 with a readable error.
 */
export function validateContact(req: Request, res: Response, next: NextFunction) {
  const { name, email, message, company } = (req.body ?? {}) as Record<string, unknown>;

  // Honeypot field filled in: pretend success so bots don't retry, but send nothing.
  if (typeof company === 'string' && company.trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  const clean = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim() : '',
    message: typeof message === 'string' ? message.trim() : '',
  };

  if (!clean.name || clean.name.length > 100) return res.status(400).json({ error: 'Please enter your name (max 100 characters).' });
  if (!EMAIL_RE.test(clean.email) || clean.email.length > 200) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (clean.message.length < 10 || clean.message.length > 5000)
    return res.status(400).json({ error: 'Message should be between 10 and 5000 characters.' });

  res.locals.contact = clean satisfies ContactBody;
  next();
}
