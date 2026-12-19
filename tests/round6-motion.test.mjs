import test from 'node:test';
import assert from 'node:assert/strict';
import {ENTRANCES, EXITS, ACCENTS, STEADY_CAPABLE, moveTransform} from '../engine/round6-motion.mjs';
import {TRANSITIONS,transitionFrame} from '../engine/round6-transitions.mjs';
import {validateBeatPlan} from '../scripts/beat-plan.mjs';

test('42 named motion trajectories have distinct finite samples and settle as intended', () => {
  const samples = new Set();
  for (const [phase,dict] of Object.entries({enter:ENTRANCES,exit:EXITS,accent:ACCENTS})) {
    for (const [name,params] of Object.entries(dict)) {
      const values = [.2,.4,.6,.8].map(t=>moveTransform(name,30*params[6]*t,30,phase));
      assert.ok(values.every(v=>Object.values(v).every(n=>typeof n==='boolean'||Number.isFinite(n))),name);
      samples.add(JSON.stringify(values));
      const end=moveTransform(name,300,30,phase);
      assert.equal(end.opacity,phase==='exit'?0:1);
      if (STEADY_CAPABLE.has(name)) assert.equal(end.rotate,0);
    }
  }
  assert.equal(samples.size,42);
});

test('transition catalogue names are distinct and normalized reveals fully resolve', () => {
  const named = TRANSITIONS.filter(n=>n!=='none');
  assert.ok(new Set(named).size>=25);
  assert.deepEqual(transitionFrame('none',.3),{opacity:1});
  const masks = named.map(n=>transitionFrame(n,.5)?.clipPath).filter(Boolean);
  assert.equal(new Set(masks).size,20);
  for (const n of named) if(transitionFrame(n,.5)) {
    assert.equal(transitionFrame(n,0).opacity,0);
    assert.deepEqual(transitionFrame(n,1).clipPath,undefined);
    assert.equal(transitionFrame(n,1).opacity,1);
  }
});

test('detailed plan catches missing sound reasons, bogus triggers and duplicate neighboring entrances', () => {
  const fixture=(id,entrance,exit,typeIn,typeOut)=>({id,boundary:{type:'scene_change',reason:'The canvas genuinely changes to a new setting.'},narration:'The shape reveals the point.',transitions:{in:{type:typeIn},out:{type:typeOut}},plan:{elements:[{id:'p',type:'shape',entrance,exit,motion:'hold',trigger:{word:'shape'}}],sfx:[],silenceReason:'Keep the soft reading beat unbroken.'}});
  const beats=[fixture('B001','inkRise','arcAway','slideLeft','graphOrigin'),fixture('B002','paperSlip','ribbonPeel','graphOrigin','focusPin')];
  assert.deepEqual(validateBeatPlan({beats}),[]);
  beats[1].plan.elements[0].entrance='inkRise'; beats[1].plan.elements[0].trigger.word='not-spoken';
  delete beats[1].plan.silenceReason;
  assert.match(validateBeatPlan({beats}).join('\n'),/not a valid word occurrence[\s\S]*silence must be intentional[\s\S]*consecutive beats share entrance/);
});

const exits=['arcAway','ribbonPeel','inkLift','shrinkPop','arcAway'];
const mk=(id,entrance,tin,tout,boundary)=>({id,boundary,narration:'The shape reveals the point.',transitions:{in:{type:tin,motivation:'Carries the idea across.'},out:{type:tout,motivation:'Carries the idea across.'}},plan:{elements:[{id:'p',type:'shape',entrance,exit:exits[Number(id.slice(-1))-1],motion:'hold',trigger:{word:'shape'}}],sfx:[],silenceReason:'Keep the soft reading beat unbroken.'}});
const sc=(reason='The canvas genuinely changes to a new setting.')=>({type:'scene_change',reason});
const cont={type:'continuation',carries:'the same kite stays on screen'};

test('boundary types: continuation takes no transition, scene_change needs a named one and a reason', () => {
  const ok=[mk('B001','inkRise','slideLeft','none',sc()),mk('B002','paperSlip','none','graphOrigin',cont),mk('B003','ribbonSweep','graphOrigin','none',sc())];
  assert.deepEqual(validateBeatPlan({beats:ok}),[]);
  const bad=structuredClone(ok); bad[1].transitions.in.type='fade'; bad[0].transitions.out.type='fade';
  assert.match(validateBeatPlan({beats:bad}).join('\n'),/continuation boundary takes no transition/);
  const noReason=structuredClone(ok); noReason[2].boundary={type:'scene_change'};
  assert.match(validateBeatPlan({beats:noReason}).join('\n'),/written reason/);
  const missing=structuredClone(ok); delete missing[1].boundary;
  assert.match(validateBeatPlan({beats:missing}).join('\n'),/boundary.type must be/);
  const noneOnChange=structuredClone(ok); noneOnChange[2].transitions.in.type='none'; noneOnChange[1].transitions.out.type='none';
  assert.match(validateBeatPlan({beats:noneOnChange}).join('\n'),/scene_change needs a named transition/);
  const noCarry=structuredClone(ok); noCarry[1].boundary={type:'continuation'};
  assert.match(validateBeatPlan({beats:noCarry}).join('\n'),/boundary.carries/);
});

test('scene changes need variety and must not be most of the lesson', () => {
  const names=['slideLeft','graphOrigin','focusPin','slideLeft','graphOrigin'];
  const beats=names.map((t,i)=>mk(`B00${i+1}`,['inkRise','paperSlip','ribbonPeel','stampSnap','counterSlide'][i],i?names[i-1]:t,t,sc()));
  const text=validateBeatPlan({beats}).join('\n');
  assert.match(text,/most boundaries should be continuations/);
  const same=[mk('B001','inkRise','slideLeft','focusPin',sc()),mk('B002','paperSlip','focusPin','focusPin',sc()),mk('B003','ribbonPeel','focusPin','none',sc())];
  assert.match(validateBeatPlan({beats:same}).join('\n'),/consecutive scene changes share transition focusPin/);
});
