import {readFile} from 'node:fs/promises';
export async function loadCatalog(path='voices/CATALOG.json'){return JSON.parse(await readFile(path,'utf8'));}
/** Checks a lesson's voice choice against the catalogue. Pure: pass catalog and previous lesson's voice. */
export function checkVoice(lesson,catalog,{previousVoice=null}={}){
  const errors=[],warnings=[];
  const names=new Set(catalog.voices.map(v=>v.voice)),ids=new Set(catalog.voices.map(v=>v.reference_id));
  if(!lesson.voice)errors.push('lesson.voice is required: pick a voice from voices/CATALOG.json');
  else if(!names.has(lesson.voice)&&!ids.has(lesson.voice))errors.push(`lesson.voice "${lesson.voice}" is not in voices/CATALOG.json`);
  if(!lesson.voice_choice_reason||lesson.voice_choice_reason.trim().length<20)errors.push('lesson.voice_choice_reason must explain the choice (subject, level, mood) in at least 20 characters');
  if(previousVoice&&lesson.voice===previousVoice&&!/(best fit|clearly the best|only suitable)/i.test(lesson.voice_choice_reason||''))warnings.push(`same voice as the previous lesson (${previousVoice}); say why it is clearly the best fit in voice_choice_reason`);
  if(lesson.formats?.teaser&&lesson.teaserVoice&&lesson.teaserVoice!==lesson.voice)errors.push('a lesson and its teaser must use the same voice: remove teaserVoice');
  return {errors,warnings};
}
