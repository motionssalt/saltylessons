import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

execFileSync(process.execPath, ['site/build.mjs']);
const { onRequest } = await import('../site/functions/[[path]].js');
const origin = 'https://example.test';
const env = {
  SITE_PASSCODE: 'fixture-not-a-real-passcode',
  SESSION_SECRET: 'fixture-not-a-real-signing-key-123456789',
};
const input = { content: 'Slope is rise over run. ```', level: 'Senior secondary', teaser: true };

function post(path, body, cookie, site = origin) {
  return onRequest({
    env,
    request: new Request(`${origin}/api/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: site, ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    }),
  });
}

function get(path, cookie) {
  return onRequest({
    env,
    request: new Request(`${origin}/api/${path}`, {
      method: 'GET',
      headers: cookie ? { Cookie: cookie } : {},
    }),
  });
}

test('private template and prompt require valid signed session and same origin', async () => {
  assert.equal((await post('prompt', input)).status, 401);
  assert.equal((await get('template')).status, 401);
  assert.equal((await post('login', { passcode: 'wrong' })).status, 401);
  assert.equal((await post('login', { passcode: env.SITE_PASSCODE }, null, 'https://other.test')).status, 403);

  const login = await post('login', { passcode: env.SITE_PASSCODE });
  assert.equal(login.status, 200);
  const h = login.headers.get('Set-Cookie');
  assert.match(h, /Secure; HttpOnly; Path=\/; SameSite=Strict/);
  const cookie = h.split(';')[0];
  const tampered = cookie.slice(0, -1) + (cookie.endsWith('a') ? 'b' : 'a');
  assert.equal((await post('prompt', input, tampered)).status, 401);
  assert.equal((await get('template', tampered)).status, 401);

  const tplRes = await get('template', cookie);
  assert.equal(tplRes.status, 200);
  const { template } = await tplRes.json();
  assert.ok(template.includes('STEP 0: CREDENTIALS'));
  assert.ok(template.includes('GITHUB_OWNER = motionssalt'));
  assert.ok(template.includes('<PASTE_GITHUB_PAT>'));
  assert.ok(template.includes('transitions mark real scene changes only'));
  assert.ok(template.includes('`continuation` = the same elements stay on screen'));
  assert.ok(template.includes('Read `docs/START_HERE.md` and everything it lists before doing anything else.'));

  const response = await post('prompt', input, cookie);
  assert.equal(response.status, 200);
  const { prompt, filename } = await response.json();
  assert.equal(filename, 'saltylessons-slope-is-rise-over-run.md');
  for (const s of [
    'STEP 0: CREDENTIALS',
    'GITHUB_OWNER = motionssalt',
    '<PASTE_GITHUB_PAT>',
    'Read `docs/START_HERE.md` and everything it lists before doing anything else.',
    'BLUEPRINT_GUIDE.md',
    'blueprint/CHUNKS.json',
    'blueprint-teaser/CHUNKS.json',
    'blueprintVersion: 2',
    'push the reviewed checkpoint',
    'Build chunk by chunk',
    'BLUEPRINT.md',
    'blueprint.json',
    'deviations.json',
    'without worrying about difficulty',
    'never lower a beat because it is hard',
    '## HARD RULE',
    's3-pro-free',
    'adrian',
    'sarah',
    'docs_read',
    'kinetic',
    'enacts',
    'metaphor',
    'BLUEPRINT_REPORT.md',
    '"teaser": true',
    '"level": "Senior secondary"',
    '\\u0060',
  ]) {
    assert.ok(prompt.toLowerCase().includes(s.toLowerCase()), `missing: ${s}`);
  }
  assert.ok(!prompt.includes(env.SITE_PASSCODE));

  const longOnly = await (await post('prompt', { ...input, teaser: false }, cookie)).json();
  assert.ok(longOnly.prompt.includes('"teaser": false'));
  assert.match((await post('logout', {}, cookie)).headers.get('Set-Cookie'), /Max-Age=0/);
});

test('site form contains only the 4 required fields and browser keeps token local', () => {
  const html = readFileSync('site/public/index.html', 'utf8');
  const briefForm = html.match(/<form id="brief">([\s\S]*?)<\/form>/)?.[1] ?? '';
  const inputs = [...briefForm.matchAll(/<(input|textarea|select)\b/g)].map((m) => m[1]);
  assert.deepEqual(inputs, ['input', 'textarea', 'select', 'input']);
  for (const lvl of ['Primary', 'Junior secondary', 'Senior secondary', 'College or university', 'Any level']) {
    assert.ok(briefForm.includes(`value="${lvl}"`), `missing level: ${lvl}`);
  }
  assert.ok(briefForm.includes('id="toggle-token"'));
  assert.ok(briefForm.includes('id="clear-token"'));
  assert.ok(!/\bchecked\b/.test(briefForm.match(/<input id="teaser"[^>]*>/)?.[0] ?? ''));
  const js = readFileSync('site/public/app.js', 'utf8');
  assert.ok(js.includes('localStorage.setItem(TOKEN_KEY'));
  assert.ok(js.includes("apiGetTemplate()"));
  assert.ok(!js.includes("apiPost('prompt'"));
});

test('browser prompt restores, persists, and inserts a fixture token without sending it', async () => {
  const {runInNewContext} = await import('node:vm');
  const template=(await import('../site/template.generated.mjs')).default;
  const storage = new Map([['saltylessons_github_pat','previous-fixture']]);
  const calls=[], nodes=new Map();
  const node=id=>{
    if (!nodes.has(id)) nodes.set(id,{value:'',checked:false,events:{},addEventListener(name,fn){this.events[name]=fn;},querySelector(){return null;},scrollIntoView(){},removeAttribute(){}});
    return nodes.get(id);
  };
  runInNewContext(readFileSync('site/public/app.js','utf8'),{
    document:{getElementById:node}, localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    fetch:async (url,req)=>{calls.push([url,req]);return {ok:true,json:async()=>url==='/api/template'?{template}:{}};},URL,Blob,
  });
  const event=id=>({preventDefault(){},currentTarget:node(id)});
  await node('unlock').events.submit(event('unlock'));
  assert.equal(node('github-token').value,'previous-fixture');
  node('github-token').value='new-test-fixture-not-a-real-token';
  node('github-token').events.input();
  assert.equal(storage.get('saltylessons_github_pat'),'new-test-fixture-not-a-real-token');
  node('content').value='A shape and its shadow.'; node('level').value='Primary';
  await node('brief').events.submit(event('brief'));
  assert.match(node('output').value,/new-test-fixture-not-a-real-token/);
  assert.match(node('output').value,/blueprint\/CHUNKS\.json/);
  assert.equal(calls.at(-1)[0],'/api/template');
  assert.equal(calls.at(-1)[1].method,'GET');
  assert.ok(!JSON.stringify(calls).includes('new-test-fixture-not-a-real-token'));
});
