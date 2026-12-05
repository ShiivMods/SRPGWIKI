import {esc} from './markdown.mjs';

// Dates already normalized by the forum must never be converted a second time.
// Cross-character synchronization only fills missing dates from a unique,
// non-disputed observation. Original reference files are not mutated.
export function harmonizeReferences(characters){
 const registry=new Map();
 for(const p of characters)for(const r of p.refs){
  if(!r.id)continue;
  const key=String(r.id),entry=registry.get(key)??{years:new Set(),blocked:false};
  if(r.dateStatus==='contradictoire'||r.dateStatus==='probable')entry.blocked=true;
  else if(Number.isInteger(r.year))entry.years.add(r.year);
  registry.set(key,entry);
 }
 for(const p of characters)p.refs=p.refs.map(r=>{
  if(Number.isInteger(r.year)||r.dateStatus||!r.id)return r;
  const entry=registry.get(String(r.id));
  if(!entry||entry.blocked||entry.years.size!==1)return r;
  return {...r,year:[...entry.years][0],dateStatus:'recoupee'};
 });
 return registry;
}
export function referenceDate(r){
 const bits=[];
 if(Number.isInteger(r.year))bits.push('An '+r.year+(r.dateStatus==='probable'?' (probable)':r.dateStatus==='recoupee'?' (recoupé)':''));
 if(r.era)bits.push(r.era);
 if(Number.isInteger(r.indexYear)&&r.indexYear!==r.year)bits.push('Index : an '+r.indexYear);
 if(Number.isInteger(r.narratedYear)&&r.narratedYear!==r.year)bits.push('Récit : an '+r.narratedYear);
 if(r.dateNote)bits.push(r.dateNote);
 return bits.length?' · '+bits.map(esc).join(' · '):'';
}
