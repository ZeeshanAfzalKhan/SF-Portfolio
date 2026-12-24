// @vitest-environment node
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import handler from './contact';

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const post = (body: unknown) =>
  handler(new Request('http://x/api/contact', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }));
const good = { name: 'Ada', email: 'ada@example.com', message: 'Hello there, nice village!' };

describe('contact function', () => {
  beforeEach(() => {
    env.RESEND_API_KEY = 're_test';
    env.CONTACT_TO = 'owner@example.com';
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete env.RESEND_API_KEY;
    delete env.CONTACT_TO;
  });

  test('only POST is allowed', async () => {
    expect((await handler(new Request('http://x/api/contact'))).status).toBe(405);
  });

  test('rejects a bad email or a too-short message, and sends nothing', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect((await post({ ...good, email: 'nope' })).status).toBe(400);
    expect((await post({ ...good, message: 'short' })).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('a filled honeypot pretends success and sends nothing', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect((await post({ ...good, company: 'Spam Inc' })).status).toBe(200);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('says it is not configured without the key', async () => {
    delete env.RESEND_API_KEY;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await post(good)).status).toBe(503);
  });

  test('emails the message through Resend with the sender as reply-to', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    expect((await post(good)).status).toBe(200);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    const sent = JSON.parse(init.body);
    expect(sent.to).toEqual(['owner@example.com']);
    expect(sent.reply_to).toContain('ada@example.com');
    expect(init.headers.Authorization).toBe('Bearer re_test');
  });
});
