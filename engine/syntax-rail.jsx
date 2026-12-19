import React from 'react';
import {FONTS,theme} from './theme.mjs';
import {ENTRANCES,moveTransform} from './round6-motion.mjs';

export const WORDS=['the','old','man','the','boats'];
const clamp=(n)=>Math.max(0,Math.min(1,n));

export function SyntaxRail({a={},s={},w,h}) {
  const p=clamp(s.progress??0), phase=a.phase??0;
  const cell=w*.177, stride=w*.196, x=i=>(w-4*stride)/2+i*stride;
  const y=h*.23, wordSize=Math.max(56,Math.min(78,cell*.32));
  const bracketY=h*.45, pinX=(x(2)+x(3))/2, left=x(0)-cell*.43, right=x(2)+cell*.43;
  const text=(label,cx,cy,fs=45,fill=theme.ink)=><text data-role="label" x={cx} y={cy} fill={fill} textAnchor="middle" fontFamily={FONTS.sans} fontSize={fs} fontWeight="700">{label}</text>;
  const badge=(label,cx,cy,dashed=false)=> <g>
    <rect x={cx-138} y={cy-48} width={276} height={76} rx={14} fill={theme.bg} stroke={theme.gold} strokeWidth={4} strokeDasharray={dashed?'9 8':undefined}/>
    {text(label,cx,cy+8,52)}
  </g>;
  const bracket=(head,tail,sy,u=1)=><path d={`M ${head} ${sy-24} Q ${head} ${sy} ${head+20} ${sy} H ${tail-20} Q ${tail} ${sy} ${tail} ${sy-24}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-u} stroke={theme.teal} fill="none" strokeWidth={7} strokeLinecap="round"/>;
  const pin=<g>
    <line x1={pinX} x2={pinX} y1={y-50} y2={bracketY+52} stroke={theme.gold} strokeWidth={5} strokeDasharray="9 7"/>
    <circle cx={pinX} cy={bracketY} r={13} fill={theme.bg} stroke={theme.gold} strokeWidth={6}/>
  </g>;
  const eq=ENTRANCES[a.enter];
  const motion=eq&&moveTransform(a.enter,p*30*eq[6],30,'enter');
  const [anchorX,anchorY]=phase===1?[x(2),h*.68]:phase===4?[w*.65,h*.80]:phase===6?[pinX,bracketY]:[(left+right)/2,bracketY];
  const active=(node)=><g opacity={motion?.opacity??p} transform={motion?`translate(${motion.tx} ${motion.ty}) translate(${anchorX} ${anchorY}) rotate(${motion.rotate}) scale(${motion.scaleX} ${motion.scaleY}) translate(${-anchorX} ${-anchorY})`:undefined}>{node}</g>;
  // ---- chunk-02 (phases 8-15): revise the structure, never the words ----
  const pin12=(x(1)+x(2))/2, tileBottom=y+54, roleY=h*.58, numY=h*.363;
  const gA=(x(0)+x(1))/2, gC=(x(3)+x(4))/2, aL=x(0)-cell*.43, aR=x(1)+cell*.43, cL=x(3)-cell*.43, cR=x(4)+cell*.43, vL=x(2)-cell*.43, vR=x(2)+cell*.43;
  const lerp=(a,b,t)=>a+(b-a)*t, pinAt=(px,lift=0)=><g>
    <line x1={px} x2={px} y1={y-50} y2={bracketY+52} stroke={theme.gold} strokeWidth={5} strokeDasharray="9 7"/>
    <circle cx={px} cy={bracketY-lift} r={13} fill={theme.bg} stroke={theme.gold} strokeWidth={6}/>
  </g>;
  const role=(label,cx,fill=theme.teal)=>text(label,cx,roleY,46,fill);
  const verbToken=(flip)=>{const sx=Math.max(.04,Math.abs(Math.cos(Math.PI*flip))); return <g transform={`translate(${x(2)} ${roleY-6}) scale(${sx} 1) translate(${-x(2)} ${-(roleY-6)})`}>
    <rect x={x(2)-138} y={roleY-54} width={276} height={76} rx={14} fill={theme.surface} stroke={theme.gold} strokeWidth={4} strokeDasharray={flip>=1?undefined:'9 8'}/>
    {text(flip<.5?'NOUN':'VERB',x(2),roleY+6,48,flip<.5?theme.muted:theme.ink)}
  </g>;};
  const numbers=<g>{WORDS.map((word,i)=><g key={i}>{text(String(i+1),x(i),numY,40,theme.muted)}</g>)}</g>;
  const own=[theme.teal,theme.teal,theme.gold,theme.green,theme.green];
  const guidesAt=(u)=><g>{WORDS.map((word,i)=>{const k=clamp(u*5-i*.8);return <g key={i} opacity={k}>
    <rect data-role="owner-tint" x={x(i)-cell/2} y={y-79} width={cell} height={133} rx={18} fill={own[i]} opacity={.16}/>
    <line x1={x(i)} x2={x(i)} y1={numY+14} y2={numY+14+(bracketY-32-numY-14)*k} stroke={own[i]} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 12"/>
    <circle cx={x(i)} cy={numY+14+(bracketY-32-numY-14)*k} r={9} fill={own[i]}/>
  </g>;})}</g>;
  const guides=guidesAt(1);
  const roleSet=(subj,verb,obj,gloss=true)=><g>
    {subj&&<g>{bracket(aL,aR,bracketY)}{role('SUBJECT',gA)}</g>}
    {verb&&<g>{bracket(vL,vR,bracketY)}{verbToken(1)}{gloss&&text('crew',x(2),roleY+84,44,theme.muted)}</g>}
    {obj&&<g>{bracket(cL,cR,bracketY)}{role('OBJECT',gC)}</g>}
  </g>;
  const para=(op=1)=><g opacity={op}>
    {text('the older people',gA,h*.80,52,theme.teal)}{text('crew',x(2),h*.80,52,theme.ink)}{text('the boats',gC,h*.80,52,theme.teal)}
  </g>;
  const late=phase>=8&&<g>
    {phase===8&&<g>
      <g opacity={.5*(1-p)}>{bracket(left,right,bracketY)}</g>
      <g opacity={.55}>{pinAt(pinX)}</g>
      {active(pinAt(lerp(pinX,pin12,p),Math.sin(Math.PI*p)*70))}
    </g>}
    {phase===9&&<g>{pinAt(pin12)}{active(<g>{bracket(aL,aR,bracketY,p)}{role('SUBJECT',gA)}</g>)}</g>}
    {phase===10&&<g>{pinAt(pin12)}{roleSet(true,false,false)}
      <g opacity={p<.5?.55:1}>{bracket(vL,vR,bracketY,clamp((p-.45)*2))}</g>
      {verbToken(p)}<g opacity={clamp((p-.55)*2.2)}>{text('crew',x(2),roleY+84,44,theme.muted)}</g></g>}
    {phase===11&&<g>{pinAt(pin12)}{roleSet(true,true,false)}{active(<g>{bracket(cL,cR,bracketY,p)}{role('OBJECT',gC)}</g>)}</g>}
    {phase===12&&<g>{pinAt(pin12)}{roleSet(true,true,true)}<g opacity={p}>{numbers}</g></g>}
    {phase===13&&<g>{pinAt(pin12)}{roleSet(true,true,true)}{numbers}{guidesAt(p)}</g>}
    {phase===14&&<g>{pinAt(pin12)}{roleSet(true,true,true,false)}{numbers}{guides}{active(para())}</g>}
    {phase===15&&<g>{pinAt(pin12)}{roleSet(true,true,true,false)}{numbers}{guides}{para()}
      <circle cx={pin12} cy={bracketY} r={30+14*p} fill="none" stroke={theme.gold} strokeWidth={5} opacity={.9-.4*p}/>
      <g opacity={.5*p}>{pinAt(pinX)}</g></g>}
  </g>;
  return <g data-syntax-phase={phase}>
    <g data-word-rail="fixed" opacity={phase===0?p:1}>
      {WORDS.map((word,i)=><g key={i}>
        <rect x={x(i)-cell/2} y={y-79} width={cell} height={133} rx={18} fill={theme.surface} stroke={theme.ink} strokeOpacity={.28} strokeWidth={4}/>
        {text(word,x(i),y+11,wordSize)}
      </g>)}
    </g>
    {phase===0&&p<1&&<path d={`M ${x(0)-cell/2} ${y+59-150*p} H ${x(4)+cell/2}`} stroke={theme.teal} strokeWidth={8} opacity={1-p}/>}
    {phase===1&&active(badge('NOUN',x(2),h*.61,true))}
    {phase===2&&active(bracket(left,right,bracketY,p))}
    {phase>=3&&phase<7&&bracket(left,right,bracketY)}
    {phase===3&&active(text('PREDICTION',(left+right)/2,h*.68,45,theme.goldText))}
    {phase===4&&active(badge('NO VERB',w*.69,h*.79,true))}
    {(phase===5||phase===6)&&<g opacity={phase===5?p:.62}>
      {WORDS.map((word,i)=><circle key={i} cx={x(i)} cy={h*.78} r={8} fill={theme.teal}/>)}
    </g>}
    {phase===6&&active(pin)}
    {late}
    {phase===7&&<g>
      {pin}
      <g transform={`rotate(${-p*6} ${pinX} ${bracketY})`}>
        {bracket(left,pinX,bracketY)}
        <circle cx={pinX} cy={bracketY} r={8} fill={theme.teal}/>
      </g>
    </g>}
  </g>;
}
