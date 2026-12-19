import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ENTRANCES,EXITS,ACCENTS,moveTransform} from './round6-motion.mjs';
import {TRANSITIONS,transitionFrame} from './round6-transitions.mjs';

const pairs=Object.keys(ENTRANCES).map((name,i)=>[name,Object.keys(EXITS)[i]]);
const masks=TRANSITIONS.filter(n=>transitionFrame(n,.5));
const fps=30, pairFrames=42, groupFrames=48, accentGroups=2, maskGroups=Math.ceil(masks.length/5);
export const totalFrames=pairs.length*pairFrames+(accentGroups+maskGroups)*groupFrames;
function Card({state,color='#e75e2e'}) {
  return <div style={{width:300,height:190,borderRadius:28,background:color,opacity:state.opacity,
    transform:`translate(${state.tx}px, ${state.ty}px) rotate(${state.rotate}deg) scale(${state.scaleX},${state.scaleY})`,boxShadow:'0 18px 35px #1112',display:'grid',placeItems:'center'}}>
    <svg width="200" height="136" viewBox="0 0 200 136"><path d="M 13 105 Q 65 112 104 53 T 188 27" stroke="#fffaf3" strokeWidth="9" fill="none"/><circle cx="105" cy="52" r="13" fill="#fffaf3"/></svg>
  </div>;
}
function Showcase() {
  const f=useCurrentFrame();
  const exhibit=f<pairs.length*pairFrames;
  const pair=pairs[Math.floor(f/pairFrames)];
  const group=Math.floor((f-pairs.length*pairFrames)/groupFrames);
  const accent=!exhibit && group<accentGroups;
  const local=exhibit?f%pairFrames:(f-pairs.length*pairFrames)%groupFrames;
  const labels=exhibit?pair:accent?Object.keys(ACCENTS).slice(group*3,group*3+3):masks.slice((group-accentGroups)*5,(group-accentGroups+1)*5);
  return <AbsoluteFill style={{background:'#faf7f2',fontFamily:'system-ui, sans-serif',color:'#181a23',padding:'90px 105px'}}>
    <div style={{fontSize:29,fontWeight:750,letterSpacing:7,color:'#2e50e9'}}>MOTIONSALT / ROUND 6</div>
    <div style={{fontSize:82,fontWeight:750,letterSpacing:-4}}>{exhibit?'Enter & exit':accent?'Motion accents':'Boundary masks'}</div>
    <div style={{fontSize:24,marginTop:8}}>Deterministic motion library · 1080p / 30 fps</div>
    <div style={{marginTop:100,display:'flex',gap:28,justifyContent:'center'}}>
      {labels.map((name,i)=><div key={name} style={{width:exhibit?620:315,height:450,border:'2px solid #dad2c6',borderRadius:33,textAlign:'center',paddingTop:39,boxSizing:'border-box',background:'#fffaf4'}}>
        <div style={{fontSize:30,fontWeight:700}}>{name}</div>
        <div style={{height:290,display:'grid',placeItems:'center',overflow:'hidden'}}>
          {exhibit||accent?<Card color={i===1?'#2e50e9':'#e75e2e'} state={moveTransform(name,exhibit&&i===1?Math.max(0,local-8):local,fps,exhibit?(i===0?'enter':'exit'):'accent')}/>:<div style={{height:184,width:267,position:'relative',background:'#edbcac',overflow:'hidden',borderRadius:15}}><div style={{position:'absolute',inset:0,background:'#2e50e9',...transitionFrame(name,Math.min(1,local/31)),display:'grid',placeItems:'center',color:'white',fontSize:58}}>✳</div></div>}
        </div>
      </div>)}
    </div>
    <div style={{position:'absolute',left:105,right:105,bottom:80,height:5,background:'#ded3c5'}}><div style={{width:`${100*(f+1)/totalFrames}%`,height:'100%',background:'#e75e2e'}}/></div>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="Round6Showcase" component={Showcase} fps={fps} width={1920} height={1080} durationInFrames={totalFrames}/>);
