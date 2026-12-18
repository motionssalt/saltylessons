import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inputs} from '../scripts/inputs.mjs';
test('both expands to two known formats',()=>assert.deepEqual(inputs('a-b2','both','draft').formats,['long','teaser']));
test('rejects malformed paths, inputs and unknown format',()=>{
  for(const slug of ['../a','a/b','-a','a\n','a;whoami','x'.repeat(65),undefined]) assert.throws(()=>inputs(slug,'long','draft'));
  assert.throws(()=>inputs('a','wide','draft')); assert.throws(()=>inputs('a','long','production'));
});
