import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['site/build.mjs']);
const {onRequest}=await import('../site/functions/[[path]].js');
const origin='https://example.test',env={SITE_PASSCODE:'fixture-not-a-real-passcode',SESSION_SECRET:'fixture-not-a-real-signing-key-123456789'};
const input={topic:'Slope',breakdown:'Show rise and run. ```',audience:'Teens',format:'long'};
function post(path,body,cookie,site=origin){return onRequest({env,request:new Request(origin+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:site,...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body)})});}
test('private prompt requires a valid signed session and same origin',async()=>{
 assert.equal((await post('prompt',input)).status,401);
 assert.equal((await post('login',{passcode:'wrong'})).status,401);
 assert.equal((await post('login',{passcode:env.SITE_PASSCODE},null,'https://other.test')).status,403);
 const login=await post('login',{passcode:env.SITE_PASSCODE}); assert.equal(login.status,200);
 const h=login.headers.get('Set-Cookie'); assert.match(h,/Secure; HttpOnly; Path=\/; SameSite=Strict/);
 const cookie=h.split(';')[0];const tampered=cookie.slice(0,-1)+(cookie.endsWith('a')?'b':'a');
 assert.equal((await post('prompt',input,tampered)).status,401);
 const response=await post('prompt',input,cookie);assert.equal(response.status,200);
 const {prompt,filename}=await response.json(); assert.equal(filename,'saltylessons-slope.md');
 for(const s of ['Rise','<PASTE_GITHUB_PAT>','## HARD RULE','BUILD_STATE.json','lessons/<slug>/STATE.json','draft','quality=final','\\u0060']) assert.ok(prompt.toLowerCase().includes(s.toLowerCase()),s);
 assert.ok(!prompt.includes(env.SITE_PASSCODE));assert.match((await post('logout',{},cookie)).headers.get('Set-Cookie'),/Max-Age=0/);
});
