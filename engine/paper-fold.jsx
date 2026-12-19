import React from 'react';
import {FONTS,theme} from './theme.mjs';

const top=[0,-1.19,0], bottom=[0,1.36,0], tip=[1.74,-.15,0];
const leftTop=[-1.74,-.15,0];
const notch=[[-1.49,.066,0],[-1.22,.10,0],[-1.25,.275,0]];
const right=[top,tip,bottom];
const blend=(a,b,p)=>a.map((x,i)=>x+(b[i]-x)*p);
const rad=n=>n*Math.PI/180;
const clamp=n=>Math.max(0,Math.min(1,n));
const rotate=([x,y,z],t)=>[x*Math.cos(t)+z*Math.sin(t),y,-x*Math.sin(t)+z*Math.cos(t)];

export function foldGeometry(deg,notched=false){
  const left=[top,leftTop,...(notched?notch:[]),bottom];
  return {right,left:left.map(p=>rotate(p,rad(deg))),gap:notch.map(p=>[-p[0],p[1],p[2]])};
}

// Vertices transform rigidly in model space, then project through a perspective camera.
// No texture interpolation, CSS scaling, WebGL or random state is involved.
export function PaperFold({a={},s={},w,h}) {
  const deg=s.foldDeg??0, az=rad(s.orbitDeg??a.orbitDeg??0), scale=Math.min(w/4.1,h/3.05);
  const fx=clamp(s.mark??0), crease=clamp(s.crease??0), shadowDepth=.085;
  const {left,right:fixed,gap}=foldGeometry(deg,a.notched);
  const project=point=>{
    const [x,y,z]=rotate(point,-az), m=8/(8-z);
    return [w/2+x*scale*m,h*.465+y*scale*m];
  };
  const xy=points=>points.map(p=>project(p).join(',')).join(' ');
  const path=(from,to,amount=1)=>`M ${project(from).join(' ')} L ${project(blend(from,to,clamp(amount))).join(' ')}`;
  const line=(from,to,amount,key,style={})=><path key={key} d={path(from,to,amount)} fill="none" stroke={theme.gold} strokeWidth={7} strokeLinecap="round" {...style}/>;
  const ring=(p,r,key,style={})=>{const [cx,cy]=project(p);return <circle key={key} cx={cx} cy={cy} r={Math.max(0,r)} fill="none" stroke={theme.gold} strokeWidth={5} {...style}/>;};
  const pointY=.49, ptL=[-.88,pointY,0], ptR=[.88,pointY,0], mid=[0,pointY,0];
  const shadows=left.map(([x,y,z])=>[x+.14*(z+shadowDepth),y+.16*(z+shadowDepth),-.08]);
  const isClosed=Math.abs(180-deg)<1.5;
  const approxTip=left[1];
  const [cx,cy]=project(mid);
  return <g data-fold-angle={deg} data-fold-mark={a.mark??'none'}>
    <polygon points={xy(shadows)} fill={theme.ink} opacity={.10+.08*Math.sin(rad(deg))}/>
    <polygon points={xy(fixed)} fill={theme.teal} fillOpacity={.26} stroke={theme.teal} strokeWidth={5} strokeLinejoin="round"/>
    <polygon points={xy(left)} fill={theme.teal} fillOpacity={.75-.20*deg/180} stroke={theme.teal} strokeWidth={5} strokeLinejoin="round"/>
    {a.notched&&isClosed&&<polygon points={xy(gap)} fill={theme.gold} stroke={theme.gold} strokeWidth={4}/>}
    {crease>0&&[line(top,[0,.08,0],crease,'crease-top',{stroke:theme.ink,strokeDasharray:'10 11',strokeWidth:5}),line(bottom,[0,.08,0],crease,'crease-bottom',{stroke:theme.ink,strokeDasharray:'10 11',strokeWidth:5})]}
    {a.mark==='tips'&&fx>0&&[ring(approxTip,22+9*(1-fx),'moving',{opacity:isClosed?1:.8}),!isClosed&&ring(tip,22,'fixed',{strokeDasharray:'5 5'}),isClosed&&ring(tip,8,'contact')]}
    {a.mark==='edge'&&fx>0&&line(tip,top,fx,'matching-edge')}
    {a.mark==='corner'&&fx>0&&[line([-.103,1.27,0],bottom,fx,'left-corner'),line([.103,1.27,0],bottom,fx,'right-corner'),ring(bottom,21*fx,'corner-contact')]}
    {a.mark==='distance'&&fx>0&&<g opacity={fx}>
      {line(mid,ptL,fx,'left-distance')}{line(mid,ptR,fx,'right-distance')}
      {ring(ptL,9,'left-pair',{fill:theme.bg})}{ring(ptR,9,'right-pair',{fill:theme.bg})}
      {[-.44,.44].map((x,i)=>line([x,pointY-.075,0],[x,pointY+.075,0],fx,`tick-${i}`))}
      <text x={cx} y={cy+66} textAnchor="middle" fill={theme.ink} stroke={theme.bg} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" fontFamily={FONTS.sans} fontWeight="700" fontSize={42}>equal distance</text>
    </g>}
    {a.mark==='notch'&&fx>0&&<g>
      {line(notch[0],notch[1],clamp(fx*2),'notch-a')}{line(notch[1],notch[2],clamp(fx*2-1),'notch-b')}
      {ring(notch[1],14*fx+6,'notch-ring',{opacity:fx})}
    </g>}
    {a.mark==='guides'&&fx>0&&<g>
      {line([0,.10,0],[-1.22,.10,0],fx,'guide-left')}{line([0,.10,0],[1.22,.10,0],fx,'guide-right')}
      {line([1.22,.10,0],[1.452,.10,0],clamp(fx*2-1),'guide-edge',{strokeDasharray:'6 9',opacity:.7})}
      {ring([-1.22,.10,0],12,'guide-ring-left',{opacity:fx})}{ring([1.22,.10,0],12,'guide-ring-right',{opacity:fx})}
      <text x={w/2} y={h-5} textAnchor="middle" fill={theme.ink} stroke={theme.bg} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" fontFamily={FONTS.sans} fontWeight="700" fontSize={42} opacity={fx}>{a.label??'same distance, different edge'}</text>
    </g>}
    {a.mark==='patch'&&fx>0&&isClosed&&<g opacity={fx}>
      <polygon points={xy(gap)} fill={theme.gold} stroke={theme.gold} strokeWidth={8} strokeLinejoin="round"/>
      {ring([-gap[1][0]*-1,gap[1][1],0],34+10*(1-fx),'patch-ring',{opacity:.9})}
      <text x={w/2} y={h-5} textAnchor="middle" fill={theme.ink} stroke={theme.bg} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" fontFamily={FONTS.sans} fontWeight="700" fontSize={42}>{a.label??'paper with no partner'}</text>
    </g>}
    {a.mark==='verdict'&&fx>0&&isClosed&&<g opacity={fx}>
      <polygon points={xy(gap)} fill={theme.gold} stroke={theme.gold} strokeWidth={6} strokeLinejoin="round"/>
      <text x={w*.25} y={h*.42} textAnchor="middle" fill={theme.goldText} fontFamily={FONTS.sans} fontWeight="700" fontSize={52}>not a line</text>
      <text x={w*.25} y={h*.42+62} textAnchor="middle" fill={theme.goldText} fontFamily={FONTS.sans} fontWeight="700" fontSize={52}>of symmetry</text>
    </g>}
    {a.mark==='outline'&&fx>0&&<g opacity={fx}>
      <polygon points={xy([top,tip,bottom,leftTop])} fill="none" stroke={theme.gold} strokeWidth={7} strokeLinejoin="round"/>
      <text x={w/2} y={h-5} textAnchor="middle" fill={theme.ink} stroke={theme.bg} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" fontFamily={FONTS.sans} fontWeight="700" fontSize={42}>{a.label??'line of symmetry'}</text>
    </g>}
  </g>;
}
