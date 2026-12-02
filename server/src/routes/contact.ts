import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { validateContact, type ContactBody } from '../middleware/validate.js';

const router = Router();

// Created lazily so the server can boot (and report a clear error) without SMTP config.
let transporter: nodemailer.Transporter | null = null;
function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465, // implicit TLS on 465, STARTTLS otherwise
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// At most 5 messages per IP every 15 minutes.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many messages. Please try again later.' } });

router.post('/', limiter, validateContact, async (_req, res) => {
  const { name, email, message } = res.locals.contact as ContactBody;
  const mailer = getTransporter();
  if (!mailer) {
    console.error('[contact] SMTP is not configured; see .env.example');
    return res.status(503).json({ error: 'The contact service is not configured yet.' });
  }

  try {
    await mailer.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_TO || process.env.SMTP_USER,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Portfolio message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('[contact] send failed', err);
    res.status(502).json({ error: 'Could not send your message right now.' });
  }
});

export default router;
