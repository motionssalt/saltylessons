import React from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {glyphs} from './strokes.mjs';
export const theme={navy:'#0b1120',ink:'#f7f8ff',muted:'#aab9d4',teal:'#5aecd4',gold:'#ffcf77',rose:'#ff859c',line:'#344363'};
const clamp=x=>Math.max(0,Math.min(1,x));
function Stroke({text,p,w,h,color}){
 const {width,strokes}=glyphs(text);const s=Math.min(w/Math.max(1,width),h/30);
 return <g transform={`translate(${(w-width*s)/2} ${(h-26*s)/2}) scale(${s})`}>
  {strokes.map(({x,d},i)=>{const t=clamp((p*strokes.length-i));return t>0?<path key={i} d={d} transform={`translate(${x} 0)`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-t} stroke={color} strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round" fill="none"/>:null;})}
 </g>;
}
function Formula({math,p,w,h,color,seed}){
 const [x,y,mw,mh]=math.view,s=Math.min(w/mw,h*.8/mh),ww=mw*s,hh=mh*s;
 return <g color={color}><defs><clipPath id={seed}><rect x={(w-ww)/2} y={0} width={ww*p} height={h}/></clipPath></defs><g clipPath={`url(#${seed})`}><svg x={(w-ww)/2} y={(h-hh)/2} width={ww} height={hh} viewBox={`${x} ${y} ${mw} ${mh}`} dangerouslySetInnerHTML={{__html:math.body}}/></g></g>;
}
function Story({p,reverse}){return <g><path d="M20 160 H700" stroke={theme.muted} strokeWidth="4" strokeDasharray="16 14"/><path d="M20 175 H700" stroke={theme.line} strokeWidth="2"/>{[40,680].map((x,i)=><g key={x}><circle cx={x} cy={160} r={7} fill={theme.gold}/><text x={x} y={213} fill={theme.ink} textAnchor="middle" fontSize={28}>{i?'B':'A'}</text></g>)}<g transform={`translate(${reverse?572-530*p:42+530*p} 83)`}><path d="M4 65 V38 Q4 31 16 29 L36 5 H85 L112 30 Q125 30 128 45 V65 Z" fill={theme.teal}/><path d="M42 13 H79 L99 30 H27 Z" fill={theme.navy}/><circle cx="31" cy="66" r="11" fill={theme.ink}/><circle cx="102" cy="66" r="11" fill={theme.ink}/></g></g>;}
function StoryProp({prop,p}){
 const x=130+460*p,c=theme.teal;
 return <g><path d="M55 178 H665" stroke={theme.line} strokeWidth="3"/><g transform={`translate(${x} 110)`}>
 {prop==='person'?<g stroke={c} fill="none" strokeWidth="6" strokeLinecap="round"><circle cy="-42" r="12"/><path d="M0 -29 V13 M-22 -9 L0 -17 L23 -2 M-21 43 L0 13 L23 43"/></g>:
 prop==='coin'?<g><circle r="46" stroke={theme.gold} strokeWidth="5" fill="none"/><text fill={theme.gold} fontSize="48" y="16" textAnchor="middle">$</text></g>:
 prop==='clock'?<g stroke={c} strokeWidth="5" fill="none" strokeLinecap="round"><circle r="48"/><path d="M0 -29 V0 L25 15" transform={`rotate(${p*180})`}/></g>:
 <g stroke={c} strokeWidth="4" fill="none"><rect x="-39" y="-39" width="78" height="78" rx="10"/><path d="M-39 -18 H39 M0 -39 V39"/></g>}
 </g></g>;
}
function Diagram({a,p}){const c=theme[a.color]??theme.teal, v={fill:'none',stroke:c,strokeWidth:4,strokeLinecap:'round',strokeLinejoin:'round'};const reveal={pathLength:1,strokeDasharray:'1 1',strokeDashoffset:1-p};const label={fill:theme.ink,fontSize:25,textAnchor:'middle'};
 switch(a.kind){
 case 'cancel':case 'cross':return <g {...v}><path d="M90 145 L630 65" {...reveal}/>{a.kind==='cross'&&<path d="M90 65 L630 145" {...reveal}/>}</g>;
 case 'circle':return <ellipse {...v} {...reveal} cx="360" cy="110" rx="280" ry="75"/>;
 case 'underline':return <path {...v} {...reveal} d="M90 155 Q360 146 630 151"/>;
 case 'highlight':return <rect x="70" y="60" rx="18" width={580*p} height="95" fill={c} opacity=".22"/>;
 case 'arrow':case 'pointer':return <path {...v} {...reveal} d={a.kind==='pointer'?'M120 180 L520 55 M478 50 L520 55 L482 88':'M90 110 H635 M600 83 L635 110 L600 137'}/>;
 case 'numberLine':{const ticks=[-6,-4,-2,0,2,4,6],x=n=>360+48*n;return <g><path d="M45 133 H675 M650 114 L675 133 L650 152" {...v}/>{ticks.map(n=><g key={n}><path d={`M${x(n)} 122 v22`} stroke={theme.ink} strokeWidth="2"/><text x={x(n)} y="178" {...label}>{n}</text></g>)}<path d={`M${x(a.from??0)} 117 Q${x(((a.from??0)+(a.to??4))/2)} 43 ${x(a.to??4)} 117`} {...v} {...reveal}/><circle cx={x(a.to??4)} cy="133" r={7*p} fill={c}/></g>;}
 case 'graph':{const pts=a.points??[[-3,2],[-2,0],[-1,-1],[0,-1.4],[1,-1],[2,0],[3,2]];return <g>{[1,2,3,4,5,6,7].map(i=><path key={i} d={`M${120+i*60} 15 v180 M120 ${i*25} h480`} stroke={theme.line}/>)}<path d="M120 105 H610 M360 195 V12" stroke={theme.ink} strokeWidth="2"/><path d={pts.map(([x,y],i)=>`${i?'L':'M'}${360+x*32} ${105-y*32}`).join(' ')} {...v} {...reveal}/></g>;}
 case 'geometry':return <g><path d="M220 177 H500 L220 35 Z" {...v} {...reveal}/><path d="M220 150 H246 V177" stroke={theme.ink} fill="none"/><text x="360" y="211" {...label}>base</text><text x="165" y="121" {...label}>height</text></g>;
 case 'diagram':case 'swap':{const words=a.words??['YOU','ARE','READY'];return <g>{words.slice(0,3).map((w,i)=><g key={i} transform={`translate(${a.kind==='swap'&&i<2?20+220*(i+(i===0?p:-p)):20+220*i} 85)`}><rect width="175" height="61" rx="16" fill={i===1?theme.line:theme.navy} stroke={c}/><text x="87" y="39" {...label}>{w}</text></g>)}{a.kind==='diagram'&&<path d="M105 84 V42 H550 V84 M325 42 V84" {...v} {...reveal}/>}</g>;}
 case 'story':return a.prop&&a.prop!=='car'?<StoryProp p={a.reverse?1-p:p} prop={a.prop}/>:<Story p={p} reverse={a.reverse}/>;
 case 'countdown':return <g><circle cx="360" cy="110" r="76" {...v} {...reveal}/><text {...label} x="360" y="127" style={{fontSize:52}}>{Math.max(0,Math.ceil((a.seconds??4)*(1-p)))}</text></g>;
 case 'recap':return <g opacity={p}><rect x="38" y="25" width="644" height="170" rx="28" fill={theme.line} stroke={c}/><text x="360" y="87" {...label} style={{fill:c,fontWeight:700}}>KEEP THIS</text><text x="360" y="143" {...label}>{a.text??'Name the move.'}</text></g>;
 default:return null;
 }
}
export function LessonBoard({scene,vertical,index,total}){
 const f=useCurrentFrame(),{fps,width,height,durationInFrames}=useVideoConfig();
 const heading=scene.heading;const pad=vertical?88:152, w=width-2*pad, contentTop=vertical?380:300,contentH=vertical?1110:610;
 const slot=contentH/scene.actions.length;
 const fade=interpolate(f,[0,Math.min(9,durationInFrames-1)],[.35,1],{extrapolateRight:'clamp'});
 return <AbsoluteFill style={{background:theme.navy,color:theme.ink,fontFamily:'Arial, sans-serif'}}>
 <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} opacity={fade}>
  <defs><pattern id="board-grid" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill={theme.line}/></pattern></defs><rect width={width} height={height} fill="url(#board-grid)" opacity=".36"/>
  <text x={pad} y={vertical?145:100} fill={theme.teal} fontSize={vertical?29:26} fontWeight="700" letterSpacing="6">SALTYLESSONS</text>
  <text data-fit="heading" x={width/2} y={vertical?292:226} textAnchor="middle" fill={theme.ink} fontFamily="Arial" fontSize={Math.min(vertical?75:92,w/(Math.max(11,heading.length)*.53))} fontWeight="700">{heading}</text>
  {scene.actions.map((a,i)=>{const start=Math.max(0,Math.round(a.start*fps));const seconds=a.seconds??Math.min(1.6,Math.max(.35,scene.seconds-a.start-.15));const p=clamp((f-start+1)/(seconds*fps));if(f<start)return null;const isText=['write','math','equation'].includes(a.kind);const color=theme[a.color]??theme.ink;const b=a.pop?spring({fps,frame:f-start,config:{damping:12,stiffness:110}}):1;const shake=a.pop?Math.sin((f-start)*2.4)*5*Math.exp(-(f-start)/4):0;const y=contentTop+i*slot; const h=slot*.83; const carry=a.kind==='equation'&&a.carry&&p<1;
    return <g key={i} transform={`translate(${pad+shake} ${y+(1-b)*20})`}>
      {a.kind==='write'?<Stroke text={a.text} p={p} w={w} h={Math.min(h,vertical?121:118)} color={color}/>:isText?<><Formula math={a.math} p={p} w={w} h={Math.min(h,155)} color={color} seed={`formula-${index}-${i}`}/>{carry?<text fill={theme.teal} textAnchor="middle" fontSize={Math.min(64,h*.4)} x={w*(.7-.4*p)} y={h*.48+(a.sourceRow-i)*slot*(1-p)} opacity={clamp(p*8)*clamp((1-p)*8)}>{a.carry}</text>:a.kind==='equation'&&p<1&&!a.carry&&<circle cx={w*(.3+.4*p)} cy={h*.78} r="7" fill={theme.teal}/>}</>:<svg x="0" y="0" width={w} height={h} viewBox="0 0 720 220"><Diagram a={a} p={p}/></svg>}
    </g>;
  })}
  <line x1={pad} y1={height-(vertical?176:85)} x2={width-pad} y2={height-(vertical?176:85)} stroke={theme.line} strokeWidth="2"/>
  <line x1={pad} y1={height-(vertical?176:85)} x2={pad+w*(index+1)/total} y2={height-(vertical?176:85)} stroke={theme.teal} strokeWidth="3"/>
  <text x={pad} y={height-(vertical?117:38)} fontSize={vertical?26:21} fill={theme.muted} letterSpacing="3">{String(index+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</text>
 </svg>
 {scene.audio&&<Audio src={staticFile(scene.audio)}/>}
 {scene.actions.map((a,i)=>a.audio&&<Sequence key={i} from={Math.round(a.start*fps)} durationInFrames={Math.max(1,Math.round((a.seconds??Math.min(1.6,Math.max(.35,scene.seconds-a.start-.15)))*fps))}><Audio loop={['write','math','equation'].includes(a.kind)} volume={['write','math','equation'].includes(a.kind)?.09:.14} src={staticFile(a.audio)}/></Sequence>)}
 </AbsoluteFill>;
}
