import {test} from 'node:test';import assert from 'node:assert/strict';
test('multiplication proof arithmetic, zero crossing, and inverse cases',()=>{
  assert.deepEqual([2,1,0,-1,-2].map(x=>x*-3||0),[-6,-3,0,3,6]);
  assert.equal(-2+-3,-5);assert.equal((-3)*(-4),12);assert.equal((-1)*(-4),4);
  for(let a=1;a<=30;a++)for(let b=1;b<=30;b++){assert.ok((a+(-a))*(-b)===0);assert.equal(a*(-b)+(-a)*(-b),0);assert.equal((-a)*(-b),a*b);}
});
