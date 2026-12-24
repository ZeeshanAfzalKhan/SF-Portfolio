/*
 * Contact form endpoint (Netlify Function). Served at /.netlify/functions/contact and,
 * via public/_redirects, at /api/contact. Emails each message through Resend's HTTPS API.
 *
 * Environment variables: in production from the Netlify dashboard; locally from client/.env,
 * which `npx netlify dev` loads. Never VITE_-prefixed, so they stay out of the browser bundle.
 *   RESEND_API_KEY  required  API key from resend.com
 *   CONTACT_TO      required  where messages are delivered
 *   RESEND_FROM     optional  sender, default "Portfolio Contact <onboarding@resend.dev>"
 */

// Netlify's Node runtime provides process.env; declared here so this file needs no @types/node.
declare const process: { env: Record<string, string | undefined> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const json = (status: number, body: unknown) => Response.json(body, { status });

export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed.' });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) ?? {};
  } catch {
    return json(400, { error: 'Invalid request.' });
  }

  // Honeypot field filled in: pretend success so bots don't retry, but send nothing.
  if (typeof body.company === 'string' && body.company.trim() !== '') return json(200, { ok: true });

  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);

  if (!name || name.length > 100) return json(400, { error: 'Please enter your name (max 100 characters).' });
  if (!EMAIL_RE.test(email) || email.length > 200) return json(400, { error: 'Please enter a valid email address.' });
  if (message.length < 10 || message.length > 5000) return json(400, { error: 'Message should be between 10 and 5000 characters.' });

  const { RESEND_API_KEY, CONTACT_TO, RESEND_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO) {
    console.error('[contact] RESEND_API_KEY or CONTACT_TO is not set');
    return json(503, { error: 'The contact service is not configured yet.' });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>',
        to: [CONTACT_TO],
        reply_to: `"${name.replace(/"/g, '')}" <${email}>`,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
      signal: AbortSignal.timeout(8_000), // stay inside the function's 10s limit
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
    return json(200, { ok: true });
  } catch (err) {
    console.error('[contact] send failed', err);
    return json(502, { error: 'Could not send your message right now.' });
  }
};
