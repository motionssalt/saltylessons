import template from '../template.generated.mjs';
const encoder = new TextEncoder(), lifetime = 8 * 3600;
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'";
const common = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': csp,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};
const ALLOWED_LEVELS = [
  'Primary',
  'Junior secondary',
  'Senior secondary',
  'College or university',
  'Any level',
];
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...common, 'Content-Type': 'application/json; charset=utf-8', ...headers },
  });
const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
async function sign(secret, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}
function equal(a, b) {
  let v = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) v |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return v === 0;
}
async function session(request, env) {
  const value = request.headers.get('cookie')?.match(/(?:^|;\s*)__Host-salty=([0-9]{10}\.[a-f0-9]{32}\.[a-f0-9]{64})(?:;|$)/)?.[1];
  if (!value) return false;
  const [exp, nonce, hash] = value.split('.');
  const now = Math.floor(Date.now() / 1000);
  return +exp > now && +exp <= now + lifetime && equal(hash, await sign(env.SESSION_SECRET, `${exp}.${nonce}.${env.SITE_PASSCODE}`));
}

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url), p = url.pathname;
  if (!p.startsWith('/api/')) {
    const r = await next();
    const headers = new Headers(r.headers);
    for (const [k, v] of Object.entries(common)) headers.set(k, v);
    return new Response(r.body, { status: r.status, headers });
  }
  if (!env.SITE_PASSCODE || env.SITE_PASSCODE.length < 12 || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    return json({ error: 'Site authentication is not configured' }, 503);
  }
  if (p === '/api/session' && request.method === 'GET') {
    return json({ authenticated: await session(request, env) });
  }
  if (p === '/api/template' && request.method === 'GET') {
    if (!(await session(request, env))) return json({ error: 'Sign in first' }, 401);
    return json({ template });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (request.headers.get('Origin') !== url.origin || !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    return json({ error: 'Invalid origin or content type' }, 403);
  }
  if (p === '/api/logout') {
    return json({ ok: true }, 200, { 'Set-Cookie': '__Host-salty=; Max-Age=0; Secure; HttpOnly; Path=/; SameSite=Strict' });
  }
  if (!['/api/login', '/api/prompt'].includes(p)) return json({ error: 'Not found' }, 404);
  if (p === '/api/prompt' && !(await session(request, env))) return json({ error: 'Sign in first' }, 401);
  const reader = request.body?.getReader();
  let size = 0, body = '';
  const decoder = new TextDecoder();
  if (!reader) return json({ error: 'Missing request' }, 400);
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 48000) {
      await reader.cancel();
      return json({ error: 'Request too large' }, 413);
    }
    body += decoder.decode(value, { stream: true });
  }
  let input;
  try {
    input = JSON.parse(body + decoder.decode());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return json({ error: 'Invalid request' }, 400);
  }
  if (p === '/api/login') {
    if (
      typeof input.passcode !== 'string' ||
      input.passcode.length > 256 ||
      !equal(await sign(env.SESSION_SECRET, input.passcode), await sign(env.SESSION_SECRET, env.SITE_PASSCODE))
    ) {
      return json({ error: 'Incorrect passcode' }, 401);
    }
    const seed = `${Math.floor(Date.now() / 1000) + lifetime}.${hex(crypto.getRandomValues(new Uint8Array(16)))}`;
    return json(
      { ok: true },
      200,
      { 'Set-Cookie': `__Host-salty=${seed}.${await sign(env.SESSION_SECRET, `${seed}.${env.SITE_PASSCODE}`)}; Max-Age=${lifetime}; Secure; HttpOnly; Path=/; SameSite=Strict` },
    );
  }
  // Never accept or store any GitHub token on the server.
  if (typeof input.content !== 'string' || input.content.length > 32000 || !input.content.trim()) {
    return json({ error: 'Add content (a full script or breakdown)' }, 400);
  }
  const level = typeof input.level === 'string' ? input.level.trim() : '';
  if (!ALLOWED_LEVELS.includes(level)) {
    return json({ error: 'Select a valid level' }, 400);
  }
  const teaser = input.teaser === true;
  const selected = { content: input.content.trim(), level, teaser };
  const firstLine = selected.content.split(/\r?\n/).find((l) => l.trim()) ?? 'lesson';
  const slug =
    firstLine
      .replace(/^#+\s*/, '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 48)
      .replace(/^-+|-+$/g, '') || 'lesson';
  const prompt = template.replace('{{LESSON_JSON}}', () => JSON.stringify(selected, null, 2).replace(/`/g, '\\u0060'));
  return json({ prompt, filename: `saltylessons-${slug}.md` });
}
