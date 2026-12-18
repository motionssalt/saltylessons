import {mathjax} from 'mathjax-full/js/mathjax.js';
import {TeX} from 'mathjax-full/js/input/tex.js';
import {SVG} from 'mathjax-full/js/output/svg.js';
import {liteAdaptor} from 'mathjax-full/js/adaptors/liteAdaptor.js';
import {RegisterHTMLHandler} from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';
const adaptor=liteAdaptor(); RegisterHTMLHandler(adaptor);
const doc=mathjax.document('',{InputJax:new TeX({packages:['base','ams'],maxBuffer:2048}),OutputJax:new SVG({fontCache:'none'})});
export function mathSvg(tex){
 const node=doc.convert(tex,{display:true});const svg=adaptor.innerHTML(node);
 if(!svg.startsWith('<svg')||svg.includes('data-mjx-error'))throw Error(`Invalid TeX: ${tex}`);
 const view=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
 return {body:svg.slice(svg.indexOf('>')+1,-6),view};
}
