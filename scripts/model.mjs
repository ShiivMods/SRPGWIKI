export function slug(s) {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
export const isScore = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10;
// Unrounded narrative total; remove only floating-point addition noise.
export function scoreTotal(values, criteria) {
  const scores = criteria.map(k=>values?.[k]);
  return scores.every(isScore) && scores.length ? Number(scores.reduce((a,b)=>a+b,0).toFixed(10)) : null;
}
export function mean(values, criteria) {
  const scores = criteria.map(k=>values?.[k]);
  return scores.every(isScore) && scores.length ? Math.round((scores.reduce((a,b)=>a+b,0)/scores.length + Number.EPSILON)*10)/10 : null;
}
// Carry forward only from an observed value, never before the first observation.
export function annual(points, keys) {
  const observed = points.filter(p=>Number.isInteger(p.year)).sort((a,b)=>a.year-b.year);
  if (!observed.length) return [];
  const first=observed[0].year, last=observed.at(-1).year;
  if (last-first>1000) throw new Error('Plage chronologique excessive');
  const byYear=new Map();
  for(const p of observed) {
    if(byYear.has(p.year)) throw new Error('Année dupliquée : '+p.year);
    byYear.set(p.year,p);
  }
  const memory={}; const out=[];
  for(let year=first;year<=last;year++){
    const p=byYear.get(year); const values={}; const carried=[];
    for(const k of keys){
      if(isScore(p?.values?.[k])) memory[k]=p.values[k];
      else if(k in memory) carried.push(k);
      if(k in memory) values[k]=memory[k];
    }
    out.push({year,values,carried});
  }
  return out;
}
export function validateData(p,n,i,r,refs,method) {
  const check=(v,msg)=>{if(!v)throw new Error(p.name+': '+msg)};
  check(typeof p.name==='string' && slug(p.name)===p.id,'identifiant invalide');
  check(['pending','review','validated'].includes(p.status),'statut invalide');
  check(Array.isArray(p.aliases)&&p.aliases.every(x=>typeof x==='string'),'surnoms invalides');
  check(p.rpsStudied===null||(Number.isInteger(p.rpsStudied)&&p.rpsStudied>=0),'nombre de RP invalide');
  for(const [obj,keys] of [[n.scores,method.criteria],[i.current,method.axes]]){
    check(obj && typeof obj==='object'&&!Array.isArray(obj),'notes manquantes');
    for(const [k,v] of Object.entries(obj)) check(keys.includes(k)&&(v===null||isScore(v)),'note invalide : '+k);
  }
  for(const [rows,keys,kind] of [[i.timeline,method.axes,'idéologie'],[n.psychology,null,'psychologie'],[r.timeline,null,'relations']]){
    check(Array.isArray(rows),'chronologie invalide');
    for(const row of rows){
      check(Number.isInteger(row.year)||(typeof row.era==='string'&&row.era.trim()),'date ou ère nécessaire');
      check(row.values&&typeof row.values==='object','valeurs manquantes');
      for(const [k,v] of Object.entries(row.values)) check((!keys||keys.includes(k))&&(v===null||isScore(v)),'valeur chronologique invalide : '+k);
    }
    try { annual(rows,keys||[...new Set(rows.flatMap(x=>Object.keys(x.values)))]); }
    catch (error) { throw new Error(p.name+': '+kind+' : '+error.message,{cause:error}); }
  }
  check(Array.isArray(refs),'références invalides');
  check(Array.isArray(r.links),'relations invalides');
  for(const ref of refs)check(typeof ref.title==='string'&&/^https?:\/\//i.test(ref.url),'référence RP invalide');
}
