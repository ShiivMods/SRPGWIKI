import {esc} from './markdown.mjs';
function bounds(period){
 const s=String(period??'').toLowerCase().replace(/’/g,"'").trim();
 let m=s.match(/^ans?\s+(-?\d+)\s+à\s+(-?\d+)$/);
 if(m)return [Number(m[1]),Number(m[2])];
 m=s.match(/^an\s+(-?\d+)$/);
 if(m)return [Number(m[1]),Number(m[1])];
 m=s.match(/^(?:enfance )?jusqu'à l'an\s+(-?\d+)$/);
 if(m)return [-Infinity,Number(m[1])];
 m=s.match(/^à partir de l'an\s+(-?\d+)$/);
 if(m)return [Number(m[1]),Infinity];
 return null;
}
const normalize=s=>String(s??'').trim().normalize('NFD').replace(/\p{Diacritic}/gu,'').toUpperCase().replace(/^ERE\s+/,'');
export function countEraReferences(eras=[],refs=[]){
 const rows=eras.map(e=>({...e,rps:0}));
 const seen=new Set(),unassigned=[];
 for(const ref of refs){
  const key=ref.id?String(ref.id):ref.url;
  if(seen.has(key))continue;
  seen.add(key);
  const explicit=normalize(ref.era);
  let matches=explicit?rows.filter(e=>normalize(e.id)===explicit||normalize(e.label)===explicit):[];
  if(!matches.length&&!explicit&&Number.isInteger(ref.year)){
   matches=rows.filter(e=>{const b=bounds(e.period);return b&&ref.year>=b[0]&&ref.year<=b[1];});
  }
  if(matches.length===1)matches[0].rps++;
  else unassigned.push(ref);
 }
 return {rows,unassigned,total:seen.size};
}
export function renderEraCounts(result){
 const {rows,unassigned,total}=result;
 if(!rows.length)return '';
 const items=rows.map(e=>({label:e.id+' · '+e.label,value:e.rps,detail:e.period}));
 if(unassigned.length)items.push({label:'RPs à classer',value:unassigned.length,detail:'Ère non indiquée ou période ambiguë'});
 const max=Math.max(1,...items.map(x=>x.value));
 const bars=items.map(x=>'<div class="bar-row"><span>'+esc(x.label)+'</span><div class="track" aria-hidden="true"><i style="width:'+(x.value/max*100)+'%"></i></div><span>'+x.value+'</span><p class="bar-description">'+esc(x.detail??'')+'</p></div>').join('');
 const pending=unassigned.length?'<details><summary>Voir les '+unassigned.length+' RPs à classer</summary><ul>'+unassigned.map(r=>'<li><a href="'+esc(r.url)+'">'+esc(r.title)+'</a>'+(Number.isInteger(r.year)?' · An '+r.year:'')+'</li>').join('')+'</ul></details>':'';
 return '<section id="repartition-rps" class="chart"><h2>Répartition des RPs par ère</h2>'+bars+'<small>'+(total-unassigned.length)+' / '+total+' références distinctes classées. Chaque RP est compté une seule fois ; un zéro signifie qu’aucune référence n’est actuellement classée dans cette ère, non que celle-ci est vide.</small>'+pending+'</section>';
}
