import {readFileSync,existsSync} from 'node:fs';
import {validateBeatPlan} from '../../../scripts/beat-plan.mjs';
const [dir='blueprint']=process.argv.slice(2);
const base=new URL('../'+dir+'/',import.meta.url).pathname;
const m=JSON.parse(readFileSync(base+'CHUNKS.json','utf8'));
const beats=[];
m.chunks.forEach((c,i)=>{const p=base+c.id+'.json'; if(existsSync(p)) beats.push(...JSON.parse(readFileSync(p,'utf8')).beats);});
const errs=validateBeatPlan({beats});
console.log(beats.length,'beats checked;',errs.length?errs.join('\n'):'validateBeatPlan: no errors');
// cue-order lint: elements should be triggered in narration order
const W=/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
let bad=0;
for(const b of beats){const ws=(b.narration.toLowerCase().match(W)||[]);
  let last=-1;
  for(const e of b.plan.elements){const t=e.trigger.word.toLowerCase();let n=e.trigger.nth||1,idx=-1,c=0;ws.forEach((w,i)=>{if(w===t&&++c===n&&idx<0)idx=i});
    if(idx<last){console.log('ORDER',b.id,e.id,'fires at word',idx,'before previous element at',last);bad++}
    last=Math.max(last,idx)}}
console.log('cue-order issues:',bad);
