const stamp=s=>{let m=Math.round(s*1000);return [Math.floor(m/3600000),Math.floor(m/60000)%60,Math.floor(m/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+','+String(m%1000).padStart(3,'0');};
export function captions(scenes){
 let t=0,n=0,out='';
 for(const scene of scenes){
  const cues=[...(scene.subtitles??[])].sort((a,b)=>a.start-b.start);
  for(let i=0;i<cues.length;i++){
   const c=cues[i],end=Math.min(c.end,cues[i+1]?.start??scene.seconds);
   if(end-c.start>=.02)out+=`${++n}\n${stamp(t+c.start)} --> ${stamp(t+end)}\n${c.text.trim().replace(/\s+/g,' ')}\n\n`;
  }
  t+=Math.round(scene.seconds*30)/30;
 }
 return out;
}
