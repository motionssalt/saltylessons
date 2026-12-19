export function inputs(slug, format, quality, chunk = ''){
  if(typeof slug!=='string'||slug.length>64||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('Invalid lesson slug');
  if(!['long','teaser','both'].includes(format))throw new Error('Invalid format');
  if(!['draft','final'].includes(quality))throw new Error('Invalid quality');
  if(chunk && (!/^chunk-(?:0[1-9]|[1-9]\d)$/.test(chunk) || format==='both' || quality!=='draft' || slug==='smoke'))throw Error('Chunk previews require a numbered chunk, one format and draft quality');
  return {slug,formats:format==='both'?['long','teaser']:[format],quality,...(chunk?{chunk}:{})};
}
