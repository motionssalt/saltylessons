const $=id=>document.getElementById(id);let url;
function setLoggedIn(ok){$('login').hidden=ok;$('studio').hidden=!ok;if(!ok){$('result').hidden=true;$('output').value='';$('brief').reset();if(url){URL.revokeObjectURL(url);url=undefined;}$('download').removeAttribute('href');}}
const status=text=>{$('status').textContent=text;};
async function api(action,data){const r=await fetch(`/api/${action}`,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json();if(!r.ok){if(action==='prompt'&&r.status===401)setLoggedIn(false);throw Error(j.error??'Request failed');}return j;}
async function form(e,work){e.preventDefault();const btn=e.currentTarget.querySelector('button');btn.disabled=true;status('');try{await work();}catch(err){status(err.message);}finally{btn.disabled=false;}}
$('unlock').addEventListener('submit',e=>form(e,async()=>{try{await api('login',{passcode:$('passcode').value});setLoggedIn(true);}finally{$('passcode').value='';}}));
$('logout').onclick=async()=>{try{await api('logout',{});setLoggedIn(false);status('Studio locked.');}catch(e){status(e.message);}};
$('brief').addEventListener('submit',e=>form(e,async()=>{const {prompt,filename}=await api('prompt',Object.fromEntries(new FormData($('brief'))));$('output').value=prompt;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([prompt],{type:'text/markdown;charset=utf-8'}));$('download').href=url;$('download').download=filename;$('result').hidden=false;status('Prompt ready.');$('result').scrollIntoView({block:'start'});}));
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('output').value);status('Copied to clipboard.');}catch{$('output').select();status('Select and copy the highlighted prompt.');}};
api('session').then(r=>setLoggedIn(r.authenticated)).catch(e=>{setLoggedIn(false);status(e.message);});
