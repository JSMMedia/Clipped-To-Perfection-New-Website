// Clipped to Perfection site Worker.
// Every page is served from static assets. Only /api/* runs this script (run_worker_first).
// /api/contact: verifies the Cloudflare Turnstile token, then forwards the contact form's
// entry.* fields to the Google Form from the server. Nothing reaches Google unless the check passes.

const GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSf1w2-MJQJttF3Xys7FwVWAc9lR0S0t89VX4WzdgRzP-ro36Q/formResponse';
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EXPECTED_ACTION = 'contact';
const ENTRY_KEY = /^entry\.\d+$/; // only real Google Form fields are forwarded
const MAX_FIELD_LENGTH = 5000;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function allowedHostnames(env) {
  return String(env.TURNSTILE_HOSTNAMES || 'clippedtoperfection.us,www.clippedtoperfection.us')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

async function verifyTurnstile(token, ip, env) {
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip) body.set('remoteip', ip);
  let res;
  try {
    res = await fetch(SITEVERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(10000) });
  } catch (e) {
    return { ok: false, reason: 'siteverify-unreachable' };
  }
  if (!res.ok) return { ok: false, reason: 'siteverify-http-' + res.status };
  let data;
  try {
    data = await res.json();
  } catch (e) {
    return { ok: false, reason: 'siteverify-bad-json' };
  }
  if (data.success !== true) return { ok: false, reason: (data['error-codes'] || []).join(',') || 'failed' };
  if (data.action !== EXPECTED_ACTION) return { ok: false, reason: 'action-mismatch' };
  const host = String(data.hostname || '').toLowerCase();
  if (!allowedHostnames(env).includes(host)) return { ok: false, reason: 'hostname-not-allowed' };
  return { ok: true };
}

async function handleContact(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  // Until the secret is set, refuse clearly so the page can tell people to call.
  if (!env.TURNSTILE_SECRET) {
    return json({ ok: false, error: 'Contact form is temporarily unavailable. Please call us at (352) 212-5603.' }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch (e) {
    return json({ ok: false, error: 'Invalid form submission.' }, 400);
  }

  const token = form.get('cf-turnstile-response');
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return json({ ok: false, error: 'Please complete the check and try again.' }, 403);
  }

  const check = await verifyTurnstile(token, request.headers.get('CF-Connecting-IP'), env);
  if (!check.ok) {
    console.log('turnstile rejected:', check.reason);
    return json({ ok: false, error: 'Please complete the check and try again.' }, 403);
  }

  // Same entry.* fields the page used to post straight to Google, consent line included.
  const out = new URLSearchParams();
  for (const [key, value] of form.entries()) {
    if (ENTRY_KEY.test(key) && typeof value === 'string') out.append(key, value.slice(0, MAX_FIELD_LENGTH));
  }
  if ([...out.keys()].length === 0) return json({ ok: false, error: 'Invalid form submission.' }, 400);

  let g;
  try {
    g = await fetch(env.GOOGLE_FORM_URL || GOOGLE_FORM_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: out,
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    console.log('google form unreachable');
    return json({ ok: false, error: 'We could not send your message. Please call us at (352) 212-5603.' }, 502);
  }
  if (g.status >= 400) {
    console.log('google form status', g.status);
    return json({ ok: false, error: 'We could not send your message. Please call us at (352) 212-5603.' }, 502);
  }
  return json({ ok: true }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
