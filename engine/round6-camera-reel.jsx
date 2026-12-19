import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {computeCamera} from './motion.mjs';

// Camera language reel: every mode runs the real computeCamera() on the same demo stage.
const fps = 30, W = 1920, H = 1080;
export const MODES = [
  ['whipPan', {mode: 'whipPan', dir: 'right'}, 'Arrival whip: hurtles in from the side, motion blur peaks mid-whip, overshoots and settles.'],
  ['whipPan (left)', {mode: 'whipPan', dir: 'left'}, 'Mirrored whip for a scene change that travels the other way.'],
  ['dollyZoom', {mode: 'dollyZoom', amount: 0.3}, 'Vertigo: the subject grows while the background layers recede.'],
  ['rackFocus', {mode: 'rackFocus', fromBlur: 12}, 'Focus pull: the stage sharpens as the background softens.'],
  ['handheld', {mode: 'handheld', amount: 1.6}, 'Handheld micro-drift: layered sines, slight roll, never jittery.'],
  ['punchIn', {mode: 'punchIn', at: 0.7, zoom: 1.45}, 'Punch-in on a key word: overshoot, hold, ease back out.'],
  ['pushIn', {mode: 'pushIn', zoom: 1.2}, 'Classic push-in toward the active element.'],
  ['zoomFocus', {mode: 'zoomFocus', toZoom: 1.6, focusX: 0.7, focusY: 0.4}, 'Zoom into one spot of the figure until the curve looks straight.'],
];
const per = 90;
export const totalFrames = MODES.length * per;

function Stage({cam}) {
  const grid = {background: 'radial-gradient(circle at 13px 13px, #cfc6b8 1.5px, transparent 2px) 0 0/26px 26px'};
  return <AbsoluteFill style={{overflow: 'hidden', background: '#faf7f2'}}>
    <div style={{position: 'absolute', inset: -400, ...grid, transform: `scale(${cam.bgZoom ?? 1})`, filter: cam.bgBlur > 0.05 ? `blur(${cam.bgBlur}px)` : undefined}}>
      <div style={{position: 'absolute', left: 1500, top: 120, width: 620, height: 620, borderRadius: '50%', border: '3px solid #e2d9cb'}}/>
      <div style={{position: 'absolute', left: 250, top: 900, width: 520, height: 520, borderRadius: '50%', border: '3px dashed #e2d9cb'}}/>
    </div>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `rotate(${cam.roll ?? 0}deg) translate(${cam.panX}px, ${cam.panY}px) scale(${cam.zoom})`, filter: cam.blur > 0.05 ? `blur(${cam.blur}px)` : undefined}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect x={420} y={250} width={1080} height={580} rx={36} fill="#fffaf4" stroke="#dad2c6" strokeWidth={3}/>
        <path d="M 520 720 Q 760 760 960 480 T 1400 330" stroke="#2e50e9" strokeWidth={14} fill="none" strokeLinecap="round"/>
        <circle cx={960} cy={480} r={26} fill="#e75e2e"/>
        <text x={960} y={330} textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize={84} fontWeight={750} fill="#181a23">The slope here</text>
      </svg>
    </div>
  </AbsoluteFill>;
}
function Reel() {
  const f = useCurrentFrame();
  const i = Math.min(MODES.length - 1, Math.floor(f / per)), local = f % per;
  const [name, cfg, blurb] = MODES[i];
  const cam = computeCamera({camera: cfg, frame: local, fps, durationInFrames: per, width: W, height: H, focusX: 960, focusY: 480});
  return <AbsoluteFill style={{background: '#faf7f2'}}>
    <Stage cam={cam}/>
    <div style={{position: 'absolute', left: 60, top: 40, fontFamily: 'system-ui, sans-serif', color: '#181a23'}}>
      <div style={{fontSize: 26, letterSpacing: 6, fontWeight: 750, color: '#2e50e9'}}>MOTIONSALT / CAMERA LANGUAGE</div>
      <div style={{fontSize: 54, fontWeight: 750}}>{name}</div>
      <div style={{fontSize: 26, marginTop: 6}}>{blurb}</div>
    </div>
  </AbsoluteFill>;
}
registerRoot(() => <Composition id="Round6CameraReel" component={Reel} fps={fps} width={W} height={H} durationInFrames={totalFrames}/>);
