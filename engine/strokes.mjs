import data from 'hersheytext/hersheytext.json' with {type:'json'};
const font=data.futural.chars;
export function glyphs(text){
 let x=0; const strokes=[];
 for(const c of text.replaceAll('−','-').replaceAll('×','x').replaceAll('’',"'")){
  if(c===' '){x+=12;continue;}
  const g=font[c.charCodeAt(0)-33];
  if(!g)throw Error(`No stroke glyph for ${c}`);
  for(const d of g.d.match(/M[^M]*/g)??[])strokes.push({x,d});
  x+=g.o?2*g.o:20;
 }
 return {width:x,strokes};
}
