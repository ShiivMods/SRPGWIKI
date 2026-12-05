import fs from 'node:fs/promises';
import path from 'node:path';
import {esc} from './markdown.mjs';
import {validateEvidence,groupFor,key,slug,associatedUsers} from './techniques-core.mjs';
export const LOCAL=true;
export async function loadTechniques(root){
 const read=async file=>{try{return JSON.parse(await fs.readFile(path.join(root,...file.split('/')),'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}};
 const published=await read('data/techniques/corpus.json'),manual=await read('data/techniques/connaissances.json'),extra=await read('.local-techniques/observations.json'),extraManual=await read('.local-techniques/connaissances.json');
 const definitions=new Map((published?.techniques??[]).map(t=>[String(t.id),t]));
 const rows=(published?.observations??[]).map(({techniqueId,...e})=>({...e,technique:definitions.get(String(techniqueId))}));
 return validateEvidence([...rows,...(manual??[]),...(extra?.observations??[]),...(extraManual??[])]);
}
const notice='<p class="notice">Corpus expérimental, non exhaustif. Seules les utilisations déclarées ou attestées dans les RPs archivés sont recensées. Une déclaration peut aussi être une maîtrise, un équipement ou un talent ; elle ne prouve pas la réussite d’une action. Aucune fiche technique de joueur consultée.</p>';
const link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
const rp=e=>link(e.url,'Message '+e.message)+(Number.isInteger(e.year)?' (an '+e.year+')':'');
const label=e=>e.kind==='usage-rp'?'Déclarée dans le RP':e.kind==='usage-texte'?'Usage attesté par le texte':'Connaissance attestée';
const actorFor=(actor,characters)=>characters.find(p=>[p.name,...(p.aliases??[])].some(n=>key(n)===key(actor.name))&&(!actor.profileId||!p.profileUrl||p.profileUrl.match(/\/profil(?:\/|-)(\d+)/)?.[1]===String(actor.profileId)));
function grouped(rows){const m=new Map();for(const e of rows){const t=e.technique;if(!m.has(t.id))m.set(t.id,{t,rows:[]});m.get(t.id).rows.push(e);}return [...m.values()].sort((a,b)=>a.t.name.localeCompare(b.t.name,'fr'));}
export function techniquePages(rows,characters,layout,pages){
 const base='/techniques/',clans=[...new Set(characters.map(p=>p.clan).filter(Boolean))];
 const put=(url,title,body)=>pages.set(url.slice(1)+'index.html',layout(title,'<article class="reading secondary-profile">'+body+'</article>',base));
 const used=rows.filter(e=>e.kind!=='connaissance'),groups=new Map(),routes=new Map(),allById=new Map(grouped(rows).map(x=>[x.t.id,x.rows]));
 for(const x of grouped(used)){const g=groupFor(x.t.category,clans);if(!groups.has(g))groups.set(g,new Map());const cats=groups.get(g),c=x.t.category;if(!cats.has(c))cats.set(c,[]);cats.get(c).push(x);routes.set(x.t.id,base+slug(g)+'/'+slug(c)+'/'+x.t.id+'/');}
 const sort=a=>a.sort((x,y)=>x[0].localeCompare(y[0],'fr'));
 let home='<h1>Encyclopédie des techniques</h1>'+notice+'<p>'+routes.size+' techniques attestées · '+new Set(used.map(e=>e.actor.profileId??key(e.actor.name))).size+' utilisateurs · '+used.length+' preuves RP.</p><p>Le classement reflète uniquement le corpus actuellement importé.</p>';
 for(const [g,cats] of sort([...groups])){
  const gu=base+slug(g)+'/',list='<ul>'+sort([...cats]).map(([c,v])=>'<li>'+link(gu+slug(c)+'/',c)+' · '+v.length+'</li>').join('')+'</ul>';home+='<h2>'+esc(g)+'</h2>'+list;
  put(gu,g,'<p>'+link(base,'Encyclopédie')+'</p><h1>'+esc(g)+'</h1>'+list);
  for(const [c,items] of cats){
   const cu=gu+slug(c)+'/';put(cu,c,'<p>'+link(base,'Encyclopédie')+' / '+link(gu,g)+'</p><h1>'+esc(c)+'</h1><ul>'+items.map(x=>'<li>'+link(routes.get(x.t.id),x.t.name)+' · '+esc(x.t.rank??'Rang non établi')+' · '+associatedUsers(x.rows).length+' utilisateur(s)</li>').join('')+'</ul>');
   for(const {t,rows:ev} of items){
    const users=associatedUsers(allById.get(t.id)),description=ev.find(e=>e.technique.description)?.technique.description;
    const actorLink=a=>{const p=actorFor(a,characters);return p?link('/personnages/'+p.id+'/techniques/',a.name):esc(a.name);};
    const references=es=>'<details><summary>Références RP ('+es.length+')</summary><ul>'+es.map(e=>'<li>'+rp(e)+' · '+esc(label(e))+(e.note?' : '+esc(e.note):'')+'</li>').join('')+'</ul></details>';
    const userTable='<table><thead><tr><th>Rang</th><th>Personnage</th><th>Utilisations attestées</th><th>Sources</th></tr></thead><tbody>'+users.filter(u=>u.count>0).map((u,i)=>'<tr><td>'+(i+1)+'</td><td>'+actorLink(u.actor)+'</td><td>'+u.count+'</td><td>'+references(u.uses)+'</td></tr>').join('')+'</tbody></table>';
    const known=users.filter(u=>u.knowledge.length);
    put(routes.get(t.id),t.name,'<p>'+link(base,'Encyclopédie')+' / '+link(cu,c)+'</p><h1>'+esc(t.name)+'</h1><p>'+esc(c)+' · '+esc(t.rank??'Rang non établi')+'</p>'+(description?'<h2>Description issue du RP</h2><p>'+esc(description)+'</p>':'')+'<h2>Utilisateurs associés</h2><p>Tri décroissant par interventions RP distinctes. Les copies et les preuves textuelles du même usage ne sont comptées qu’une fois.</p>'+userTable+(known.length?'<h3>Connaissances attestées (hors compteur)</h3><ul>'+known.map(u=>'<li>'+actorLink(u.actor)+references(u.knowledge)+'</li>').join('')+'</ul>':''));
   }
  }
 }
 home+='<h2>Fiches techniques individuelles</h2><ul>'+characters.map(p=>'<li>'+link('/personnages/'+p.id+'/techniques/',p.name)+'</li>').join('')+'</ul>';
 if(!rows.length)home+='<p>Aucune archive importée pour le moment.</p>';
 put(base,'Techniques',home);
 for(const p of characters){
  const own=rows.filter(e=>actorFor(e.actor,characters)?.id===p.id);
  let body='<p>'+link('/personnages/'+p.id+'/',p.name)+' / '+link(base,'Encyclopédie')+'</p><h1>Fiche technique : '+esc(p.name)+'</h1>'+notice;
  for(const [title,filter] of [['Capacités utilisées en RP',e=>e.kind!=='connaissance'],['Connaissances attestées par le texte',e=>e.kind==='connaissance']]){
   const list=grouped(own.filter(filter));body+='<h2>'+title+'</h2>'+(list.length?'<ul>'+list.map(({t,rows:ev})=>'<li><strong>'+(routes.has(t.id)?link(routes.get(t.id),t.name):esc(t.name))+'</strong> · '+esc(t.category)+' · '+esc(t.rank??'Rang non établi')+(title.startsWith('Capacités')?' · '+new Set(ev.map(e=>e.message)).size+' intervention(s)':'')+'<ul>'+ev.map(e=>'<li>'+esc(label(e))+' · '+rp(e)+(e.note?' : '+esc(e.note):'')+'</li>').join('')+'</ul></li>').join('')+'</ul>':'<p>Aucune preuve intégrée pour cette rubrique.</p>');
  }
  put('/personnages/'+p.id+'/techniques/','Fiche technique : '+p.name,body);
 }
}
