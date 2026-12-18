import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkVoice} from '../scripts/voice-gate.mjs';
const cat=JSON.parse(await readFile(new URL('../voices/CATALOG.json',import.meta.url)));
test('catalogue has profiles for every voice',()=>{
  assert.ok(cat.voices.length>=6);
  for(const v of cat.voices){for(const k of ['voice','reference_id','gender','tone','pace','energy','accent','best_for_subjects','best_for_levels','avoid_for','emotion_tag_notes'])assert.ok(v[k],`${v.voice} missing ${k}`);assert.match(v.reference_id,/^[0-9a-f]{32}$/);}
});
test('valid choice passes',()=>assert.deepEqual(checkVoice({voice:'sarah',voice_choice_reason:'Warm explainer suits junior secondary algebra'},cat).errors,[]));
test('missing, unknown, short reason fail',()=>{
  assert.ok(checkVoice({},cat).errors.length>=2);
  assert.ok(checkVoice({voice:'nobody',voice_choice_reason:'long enough reason here ok'},cat).errors.length);
  assert.ok(checkVoice({voice:'sarah',voice_choice_reason:'nice'},cat).errors.length);
});
test('repeat warns, teaser mismatch fails',()=>{
  assert.equal(checkVoice({voice:'sarah',voice_choice_reason:'Warm explainer suits junior secondary algebra'},cat,{previousVoice:'sarah'}).warnings.length,1);
  assert.ok(checkVoice({voice:'sarah',teaserVoice:'adrian',formats:{teaser:[]},voice_choice_reason:'Warm explainer suits junior secondary algebra'},cat).errors.length);
});
