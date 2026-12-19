// Pixel offsets and degrees at 1080p. The shared interpolation only supplies time;
// each trajectory combines different displacement, pivot and deformation primitives.
const base = {visible:true,opacity:1,tx:0,ty:0,scaleX:1,scaleY:1,rotate:0};
const clamp = (v) => Math.max(0,Math.min(1,v));
const curve = (t, mode) => mode === 'snap' ? 1-(1-t)**5 : mode === 'glide' ? t*t*(3-2*t) : 1-(1-t)**3;
// [dx,dy,rotation,scaleX delta,scaleY delta,bow,duration seconds,feel]
export const ENTRANCES = Object.freeze({
  inkRise:[0,22,0,0,0,0,.36,'editorial'], paperSlip:[-75,0,0,0,0,0,.42,'glide'],
  counterSlide:[70,0,0,0,0,0,.38,'editorial'], softFocus:[0,0,0,-.06,-.06,0,.52,'glide'],
  baselineLock:[0,-14,0,0,0,7,.42,'snap'], railApproach:[-42,12,0,0,0,13,.45,'glide'],
  arcingLift:[-100,48,8,-.08,-.08,-60,.65,'glide'], hingeUnfold:[0,20,-14,-.04,-.75,5,.7,'glide'],
  rubberPull:[-58,0,0,-.36,.19,0,.44,'snap'], stampSnap:[0,-36,-9,.15,.15,0,.27,'snap'],
  foldedDrop:[20,-100,20,-.24,-.26,35,.55,'glide'], orbitDock:[-118,5,11,-.14,-.14,-75,.7,'glide'],
  perspectiveRush:[15,0,-1,-.68,-.68,12,.58,'snap'], buoyantLift:[0,92,-7,-.1,.21,-34,.5,'snap'],
  letterpress:[0,-27,4,.23,-.14,12,.46,'editorial'], ribbonSweep:[-125,-24,6,.25,-.29,55,.62,'glide'],
  springPin:[27,35,12,-.28,-.28,-24,.43,'snap'], softLanding:[0,-56,0,.10,-.19,22,.6,'glide'],
});
export const EXITS = Object.freeze({
  inkLift:[0,-17,0,0,0,0,.34,'editorial'], paperReturn:[-60,0,0,0,0,0,.36,'glide'],
  reverseRail:[65,0,0,0,0,0,.4,'editorial'], softenAway:[0,0,0,-.05,-.05,0,.38,'glide'],
  baselineLower:[0,14,0,0,0,5,.31,'snap'], railDepart:[45,-12,0,0,0,-11,.45,'glide'],
  arcAway:[95,-36,-7,-.12,-.12,-45,.46,'editorial'], hingeShut:[-10,18,16,-.04,-.79,0,.5,'glide'],
  rubberRelease:[70,0,0,.29,-.42,-9,.36,'snap'], stampRecoil:[0,-38,4,.12,.12,0,.25,'snap'],
  foldedFall:[-23,94,-19,-.19,-.19,-26,.42,'editorial'], orbitRelease:[112,20,12,-.19,-.19,70,.58,'glide'],
  perspectiveRetreat:[22,-5,0,-.71,-.71,20,.53,'glide'], buoyantDrift:[0,-90,-10,-.08,.14,25,.52,'editorial'],
  pressAway:[16,20,-4,.24,-.29,-13,.39,'snap'], ribbonPeel:[100,-28,-8,.26,-.39,-56,.6,'glide'],
  pinRelease:[-24,32,-11,-.39,-.39,14,.35,'snap'], settleUnder:[0,60,0,.09,-.22,24,.55,'glide'],
});
export const ACCENTS = Object.freeze({
  breath:[0,0,0,.035,.035,0,.72,'glide'], lean:[9,0,-4,0,0,3,.52,'glide'],
  nudge:[15,0,0,0,0,0,.36,'snap'], tickShake:[6,0,0,0,0,0,.24,'snap'],
  squashTap:[0,4,0,.14,-.13,0,.31,'snap'], arcEcho:[14,-12,3,0,0,9,.48,'glide'],
});
export const STEADY_CAPABLE = new Set([...Object.keys(ENTRANCES).slice(0,6),...Object.keys(EXITS).slice(0,6)]);

export function moveTransform(mode, elapsedFrames, fps, phase) {
  const entry = (phase === 'enter' ? ENTRANCES : phase === 'exit' ? EXITS : ACCENTS)[mode];
  if (!entry) return null;
  const [x,y,r,sx,sy,bow,seconds,feel] = entry;
  const t = clamp(elapsedFrames / (seconds*fps));
  const e = curve(t,feel), arc = Math.sin(t*Math.PI);
  const d = phase === 'enter' ? 1-e : phase === 'exit' ? e : mode === 'tickShake' ? Math.sin(t*5*Math.PI)*(1-t) : arc;
  return {...base, visible:phase !== 'enter' || elapsedFrames >= 0,
    opacity:phase === 'enter' ? clamp(t*3.2) : phase === 'exit' ? 1-e : 1,
    tx:x*d,ty:y*d+bow*arc,rotate:r*d,scaleX:1+sx*d,scaleY:1+sy*d};
}
