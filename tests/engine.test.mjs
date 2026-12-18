import test from 'node:test';
import assert from 'node:assert/strict';
import {mathSvg} from '../scripts/math.mjs';
import {glyphs} from '../engine/strokes.mjs';
import {validateLesson} from '../scripts/validate.mjs';
import {captions} from '../scripts/captions.mjs';
const lesson={title:'Test',formats:{long:[{heading:'Try this',seconds:4,beats:[{text:'Hold on.',actions:[0]}],actions:[{kind:'write',text:'hello',start:1}]}]}};
test('independent strokes, fraction vectors, caption offsets',()=>{
 assert.equal(glyphs('x').strokes.length,2);assert.match(mathSvg('\\frac{1}{2}').body,/<path/);
 assert.match(captions([{seconds:3},{seconds:2,subtitles:[{start:.1,end:1,text:'Hi'}]}]),/00:00:03,100 --> 00:00:04,000/);
});
test('schema rejects unsafe data and incompatible beat indices',()=>{
 assert.doesNotThrow(()=>validateLesson(lesson));
 for(const bad of [{kind:'bad',start:0},{kind:'write',text:'hello',start:6},{kind:'write',text:'hello',start:1,sfx:'../forbidden'}]){
  const x=structuredClone(lesson);x.formats.long[0].actions=[bad];assert.throws(()=>validateLesson(x));
 }
 const x=structuredClone(lesson);x.formats.long[0].beats[0].actions=[2];assert.throws(()=>validateLesson(x),/beat/);
});
test('Edge sentence offsets are clipped to the next caption start',()=>{
 const srt=captions([{seconds:5,subtitles:[{start:.1,end:1.2,text:'First'},{start:1.1,end:2,text:'Second'}]}]);
 assert.match(srt,/00:00:00,100 --> 00:00:01,100/);
});
