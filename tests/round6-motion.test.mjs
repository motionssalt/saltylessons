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
  assert.ok(new Set(TRANSITIONS).size>=25);
  const masks = TRANSITIONS.map(n=>transitionFrame(n,.5)?.clipPath).filter(Boolean);
  assert.equal(new Set(masks).size,20);
  for (const n of TRANSITIONS) if(transitionFrame(n,.5)) {
    assert.equal(transitionFrame(n,0).opacity,0);
    assert.deepEqual(transitionFrame(n,1).clipPath,undefined);
    assert.equal(transitionFrame(n,1).opacity,1);
  }
});

test('detailed plan catches missing sound reasons, bogus triggers and duplicate neighboring entrances', () => {
  const fixture=(id,entrance,exit,typeIn,typeOut)=>({id,narration:'The shape reveals the point.',transitions:{in:{type:typeIn},out:{type:typeOut}},plan:{elements:[{id:'p',type:'shape',entrance,exit,motion:'hold',trigger:{word:'shape'}}],sfx:[],silenceReason:'Keep the soft reading beat unbroken.'}});
  const beats=[fixture('B001','inkRise','arcAway','slideLeft','graphOrigin'),fixture('B002','paperSlip','ribbonPeel','graphOrigin','focusPin')];
  assert.deepEqual(validateBeatPlan({beats}),[]);
  beats[1].plan.elements[0].entrance='inkRise'; beats[1].plan.elements[0].trigger.word='not-spoken';
  delete beats[1].plan.silenceReason;
  assert.match(validateBeatPlan({beats}).join('\n'),/not a valid word occurrence[\s\S]*silence must be intentional[\s\S]*consecutive beats share entrance/);
});
