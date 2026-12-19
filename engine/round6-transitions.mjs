// Normalized reveals preserve their geometry at both lesson aspect ratios.
const pc = (n) => `${Math.round(n*1000)/1000}%`;
const poly = (...points) => `polygon(${points.map(([x,y])=>`${pc(x)} ${pc(y)}`).join(',')})`;
const inset = (t,r,b,l) => `inset(${[t,r,b,l].map(pc).join(' ')})`;
const iris = (u,x,y) => `circle(${pc(150*u)} at ${pc(x)} ${pc(y)})`;
const symmetric = (u) => 50*(1-u);
const mask = {
  marginSweep:u=>inset(0,100*(1-u),0,0), reverseSweep:u=>inset(0,0,0,100*(1-u)),
  skylight:u=>inset(0,0,100*(1-u),0), floorRise:u=>inset(100*(1-u),0,0,0),
  shutterSplit:u=>inset(0,symmetric(u),0,symmetric(u)), ledgerSplit:u=>inset(symmetric(u),0,symmetric(u),0),
  diamondBloom:u=>poly([50,50-100*u],[50+100*u,50],[50,50+100*u],[50-100*u,50]),
  originIris:u=>iris(u,50,50), cornerIris:u=>iris(u,0,0), cornerDrift:u=>iris(u,100,100),
  graphOrigin:u=>iris(u,24,78), focusPin:u=>iris(u,72,30),
  slashForward:u=>poly([0,0],[200*u,0],[200*u-100,100],[0,100]),
  slashBack:u=>poly([100-200*u,0],[100,0],[100,100],[200-200*u,100]),
  chevronCarry:u=>poly([0,0],[115*u-15,0],[115*u,50],[115*u-15,100],[0,100]),
  chevronReturn:u=>poly([115-115*u,0],[100,0],[100,100],[115-115*u,100],[100-115*u,50]),
  gutterOpen:u=>inset(symmetric(u),symmetric(u),symmetric(u),symmetric(u)),
  offsetWindow:u=>inset(18*(1-u),66*(1-u),65*(1-u),15*(1-u)),
  lensStretch:u=>`ellipse(${pc(90*u)} ${pc(100*u)} at 50% 50%)`,
  horizonStretch:u=>`ellipse(${pc(145*u)} ${pc(100*u)} at 0% 50%)`,
};
export const TRANSITIONS = Object.freeze([...Object.keys(mask),'slideLeft','wipe','zoomThrough','carry','matchCut','fade','cut','none']);
export function transitionFrame(name, progress) {
  const u = Math.min(1,Math.max(0,progress));
  if (name === 'none') return {opacity:1};
  if (name === 'cut') return {opacity:u>0 ? 1 : 0};
  if (name === 'fade') return {opacity:u};
  if (!Object.hasOwn(mask,name)) return null;
  return {opacity:u===0 ? 0 : 1,clipPath:u===1 ? undefined : mask[name](u)};
}
