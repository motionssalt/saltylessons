import React from 'react';
import {AbsoluteFill, Composition, registerRoot, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {LessonBoard} from './board.jsx';
export function Board({lesson, format}) {
  const frame=useCurrentFrame();
  if (lesson.scenes) { let cursor=0;return <AbsoluteFill>{lesson.scenes.map((scene,index)=>{const from=cursor;const durationInFrames=Math.round(scene.seconds*30);cursor+=durationInFrames;return <Sequence key={index} from={from} durationInFrames={durationInFrames}><LessonBoard scene={scene} vertical={format==="teaser"} index={index} total={lesson.scenes.length}/></Sequence>;})}</AbsoluteFill>; }
  return <AbsoluteFill style={{background:'#0c1223',color:'#f6f8ff',fontFamily:'sans-serif',justifyContent:'center',alignItems:'center',textAlign:'center',padding:64}}>
    <h1 style={{fontSize:72,margin:0}}>{lesson.title}</h1>
    <div style={{marginTop:32,width:360,height:6,background:'#273756',borderRadius:8}}><div style={{height:'100%',width:`${interpolate(frame,[0,240],[0,100],{extrapolateRight:'clamp'})}%`,background:'#54e3cb',borderRadius:8}}/></div>
  </AbsoluteFill>;
}
const dimensions={long:[1920,1080],teaser:[1080,1920]};
function Root(){return <Composition id="Board" component={Board} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{lesson:{title:'SaltyLessons'},format:'long'}} calculateMetadata={({props})=>{const [width,height]=dimensions[props.format];return {width,height,durationInFrames:props.durationInFrames??300};}} />;}
registerRoot(Root);
