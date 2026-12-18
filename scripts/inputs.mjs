export function inputs(slug, format, quality){
  if(typeof slug!=='string'||slug.length>64||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('Invalid lesson slug');
  if(!['long','teaser','both'].includes(format))throw new Error('Invalid format');
  if(!['draft','final'].includes(quality))throw new Error('Invalid quality');
  return {slug,formats:format==='both'?['long','teaser']:[format],quality};
}
