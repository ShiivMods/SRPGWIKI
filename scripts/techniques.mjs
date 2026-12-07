import fs from 'node:fs/promises';
import path from 'node:path';
import {esc} from './markdown.mjs';
import {validateEvidence,classifyTechnique,rankOrder,key,slug,associatedUsers} from './techniques-core.mjs';
export const LOCAL=true;
export async function loadTechniques(root){
 const read=async file=>{try{return JSON.parse(await fs.readFile(path.join(root,...file.split('/')),'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}};
 const published=await read('data/techniques/corpus.json'),manual=await read('data/techniques/connaissances.json'),extra=await read('.local-techniques/observations.json'),extraManual=await read('.local-techniques/connaissances.json');
 const definitions=new Map((published?.techniques??[]).map(t=>[String(t.id),t]));
 const rows=(published?.observations??[]).map(({techniqueId,...e})=>({...e,technique:definitions.get(String(techniqueId))}));
 return validateEvidence([...rows,...(manual??[]),...(extra?.observations??[]),...(extraManual??[])]);
}
export function techniquePages(rows,characters,layout,pages){
 const base='/techniques/',clans=[...new Set(characters.map(p=>p.clan).filter(Boolean))];
 const link=(url,label)=>`<a href="${esc(url)}">${esc(label)}</a>`;
 const num=n=>Number(n).toLocaleString('fr-FR');
 const plural=(n,s,p=s+'s')=>`${num(n)} ${n===1?s:p}`;
 const rank=t=>t.rank||'Rang non établi';
 const note='<details class="tx-method"><summary>À propos du corpus et des preuves</summary><p>Corpus expérimental, non exhaustif. Seules les utilisations déclarées ou attestées dans les RPs archivés sont recensées. Une déclaration peut aussi être une maîtrise, un équipement ou un talent ; elle ne prouve pas la réussite d’une action. Aucune fiche technique de joueur consultée. Les connaissances attestées sont exclues des compteurs d’utilisation.</p></details>';
 const icons={katon:'M12 22c4 0 7-3 7-7 0-3-2-5-4-7 0 3-2 4-3 4 1-4-1-7-3-10 0 4-5 7-5 13 0 4 3 7 8 7z',suiton:'M12 2C8 8 4 12 4 16a8 8 0 0 0 16 0c0-4-4-8-8-14z',doton:'M3 19 9 8l4 5 3-8 5 14z',raiton:'M13 2 4 14h7l-1 8 10-12h-8z',futon:'M3 8h13a3 3 0 1 0-3-3M2 12h18a2 2 0 0 1 0 4h-3M4 16h6a3 3 0 1 1-3 3',mokuton:'M12 22V10M12 16 6 12M12 13l6-5M4 11a5 5 0 0 1 3-8 5 5 0 0 1 9 1 5 5 0 0 1 4 8H4z',taijutsu:'M4 13V8a2 2 0 0 1 4 0v3-6a2 2 0 0 1 4 0v6-7a2 2 0 0 1 4 0v7-4a2 2 0 0 1 4 0v7c0 3-2 5-4 7H9l-5-6z',kenjutsu:'m4 20 4-4m-2-4 6 6M9 15 20 4l1-1v6L12 18',kyujutsu:'M4 3c12 2 12 16 0 18l7-9-7-9m7 9h11m-4-4 4 4-4 4',genjutsu:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',dojutsu:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 8v8M8 12h8',senseur:'M12 3v18M3 12h18M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',fuinjutsu:'M4 4h16v16H4zM8 8h8v8H8zM12 4v4m0 8v4', 'irou jutsu':'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',kuchiyose:'M12 2 15 9l7 3-7 3-3 7-3-7-7-3 7-3z'};
 const tone=c=>({katon:'fire',raiton:'storm',suiton:'water',doton:'earth',futon:'wind',hyoton:'ice',mokuton:'wind',yoton:'fire',genjutsu:'storm',dojutsu:'storm'})[key(c)]||'neutral';
 const symbol=c=>`<span class="tx-symbol tx-${tone(c)}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key(c)]||(key(c)==='armes legendaires / uniques'?'M12 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5M4 20l5-5m-6 2 4 4':null)||'M12 3 21 12 12 21 3 12zM12 8v8M8 12h8'}"/></svg></span>`;
 const actorFor=a=>characters.find(p=>[p.name,...(p.aliases??[])].some(n=>key(n)===key(a.name))&&(!a.profileId||!p.profileUrl||p.profileUrl.match(/\/profil(?:\/|-)(\d+)/)?.[1]===String(a.profileId)));
 const actorLink=a=>{const p=actorFor(a);return p?link('/personnages/'+p.id+(p.secondary?'/':'/techniques/'),a.name):esc(a.name);};
 const portrait=(name,p)=>p?.miniAvatar||p?.avatar?`<img class="tx-avatar" src="${esc(p.miniAvatar||p.avatar)}" alt="" loading="lazy" decoding="async">`:`<span class="tx-avatar tx-initial" aria-hidden="true">${esc(name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())}</span>`;
 const groupRows=rs=>{const m=new Map();for(const e of rs){const t=e.technique;if(!m.has(t.id))m.set(t.id,{t,rows:[]});m.get(t.id).rows.push(e);}return [...m.values()].sort((a,b)=>a.t.name.localeCompare(b.t.name,'fr'));};
 const used=rows.filter(e=>e.kind!=='connaissance'),groups=new Map(),routes=new Map(),allById=new Map(groupRows(rows).map(x=>[x.t.id,x.rows]));
 const entries=groupRows(used).map(x=>{const {group:g,category:c,variant,clan}=classifyTechnique(x.t,clans);const users=associatedUsers(allById.get(x.t.id)),active=users.filter(u=>u.count>0);const item={...x,g,c,variant,clan,users,active,count:active.reduce((a,u)=>a+u.count,0),description:x.rows.find(e=>e.technique.description)?.technique.description||''};if(!groups.has(g))groups.set(g,new Map());const cats=groups.get(g);if(!cats.has(c))cats.set(c,[]);cats.get(c).push(item);routes.set(x.t.id,base+slug(g)+'/'+slug(c)+'/'+x.t.id+'/');return item;});
 const familyOrder=['Affinités de base','Affinités rares ou héréditaires','Capacités héréditaires','Techniques martiales','Armes légendaires et uniques','Techniques spécialisées','Autres catégories'];
 const ordered=m=>[...m].sort((a,b)=>{const ia=familyOrder.indexOf(a[0]),ib=familyOrder.indexOf(b[0]);return ia>=0&&ib>=0?ia-ib:a[0].localeCompare(b[0],'fr');});
 const byRank=(a,b)=>rankOrder(a.t.rank)-rankOrder(b.t.rank)||a.t.name.localeCompare(b.t.name,'fr');
 const put=(url,title,body)=>pages.set(url.slice(1)+'index.html',layout(title,`<div class="tx">${body}</div>`,base).replace('</head>','<link rel="stylesheet" href="/assets/techniques.css"><script defer src="/assets/techniques.js"></script></head>'));
 const crumbs=(...items)=>`<nav class="tx-crumb" aria-label="Fil d’Ariane">${link(base,'Encyclopédie')}${items.map(([url,label])=>`<span aria-hidden="true">/</span>${url?link(url,label):`<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
 const stat=(n,label)=>`<div class="tx-stat"><strong>${num(n)}</strong><span>${esc(label)}</span></div>`;
 const section=(title,body,id='')=>`<section class="tx-section"${id?` id="${id}"`:''}><h2>${esc(title)}</h2>${body}</section>`;
 const header=(eyebrow,title,description,stats='',ico='')=>`<div class="tx-hero"><div>${ico}<div class="tx-kicker">${esc(eyebrow)}</div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${stats?`<div class="tx-stats">${stats}</div>`:''}</div>`;
 const categoryCards=(cats,g,root=base)=>`<div class="tx-categories">${ordered(cats).map(([c,v])=>`<a class="tx-category" href="${root+slug(g)+'/'+slug(c)}/">${symbol(c)}<span><strong>${esc(c)}</strong><small>${plural(v.length,'technique')}${key(c)==='mokuton'?' · Clan Kirishitan':''}</small></span><span aria-hidden="true">›</span></a>`).join('')}</div>`;
 const effect=description=>`<div class="tx-effect"><span class="tx-effect-label">Effets</span>${description?.trim()?`<p>${esc(description)}</p>`:'<p class="tx-effect-missing">Effets non renseignés dans le corpus.</p>'}</div>`;
 const card=(x,evidence=null)=>`<article class="tx-card" data-name="${esc(x.t.name)}" data-group="${esc(x.g)}" data-category="${esc(x.c)}" data-rank="${esc(rank(x.t))}" data-rank-order="${rankOrder(x.t.rank)}" data-search="${esc([x.t.name,x.c,x.g,rank(x.t),x.variant||'',x.description].join(' '))}"><div class="tx-card-heading">${symbol(x.c)}<div class="tx-card-title"><small>${esc(x.c)}${x.variant?' · '+esc(x.variant):''}${x.clan?' · Clan '+esc(x.clan):''}</small><h3>${esc(x.t.name)}</h3></div><span class="tx-rank">${esc(rank(x.t))}</span></div>${effect(x.description)}${evidence||routes.has(x.t.id)?`<div class="tx-card-foot">${evidence?refs(evidence):''}${routes.has(x.t.id)?`<a class="tx-detail-link" href="${routes.get(x.t.id)}" aria-label="Voir la fiche technique : ${esc(x.t.name)}">Voir la fiche technique <span aria-hidden="true">→</span></a>`:''}</div>`:''}</article>`;
 const opts=(arr,all)=>`<option value="">${all}</option>${[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'fr')).map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}`;
 const catalog=(list,{title='Catalogue des techniques',id='catalogue',personal=false,empty='Aucune archive importée pour le moment.'}={})=>`<section class="tx-section tx-catalog" data-tx-catalog id="${esc(id)}"><div class="tx-section-head"><h2>${esc(title)}</h2><span class="tx-muted">${plural(list.length,'technique')}</span></div><div class="tx-controls" hidden><label class="tx-search-label">Recherche<input type="search" data-tx-search placeholder="Technique, catégorie, effet…" autocomplete="off"></label><label>Famille<select data-tx-group>${opts(list.map(x=>x.g),'Toutes')}</select></label><label>Catégorie<select data-tx-category>${opts(list.map(x=>x.c),'Toutes')}</select></label><label>Rang<select data-tx-rank>${opts(list.map(x=>rank(x.t)),'Tous')}</select></label><label>Trier par<select data-tx-sort><option value="rank">Rang (D → Kinjutsu)</option><option value="name">Nom (A-Z)</option></select></label></div><div class="tx-results" hidden><span data-tx-status role="status"></span><button type="button" data-tx-reset>Réinitialiser</button></div><div class="tx-grid" data-tx-grid>${[...list].sort(byRank).map(x=>card(x,personal?x.rows:null)).join('')}</div><p data-tx-empty hidden>Aucune technique ne correspond à ces filtres.</p><div class="tx-pagination" data-tx-pagination hidden><button type="button" data-tx-prev>← Précédent</button><span data-tx-page></span><button type="button" data-tx-next>Suivant →</button></div>${!list.length?`<p class="tx-muted">${esc(empty)}</p>`:''}</section>`;
 const refs=es=>`<details class="tx-references"><summary>${plural(es.length,'référence RP')}</summary><ul>${es.map(e=>`<li>${link(e.url,'Message '+e.message)}${Number.isInteger(e.year)?` · An ${e.year}`:''}<small>${e.kind==='usage-rp'?'Déclarée dans le RP':e.kind==='usage-texte'?'Usage attesté par le texte':'Connaissance attestée'}</small>${e.note?`<p>${esc(e.note)}</p>`:''}</li>`).join('')}</ul></details>`;
 const usersList=(us,knowledge=false)=>`<div class="tx-users">${us.map((u,i)=>`<div class="tx-user">${knowledge?'':`<span class="tx-place">${i+1}</span>`}${portrait(u.actor.name,actorFor(u.actor))}<div class="tx-user-main"><strong>${actorLink(u.actor)}</strong>${knowledge?'':`<div class="tx-meter" aria-hidden="true"><i style="width:${Math.round(100*u.count/Math.max(1,us[0].count))}%"></i></div>`}${refs(knowledge?u.knowledge:u.uses)}</div>${knowledge?'':`<strong class="tx-user-count">${num(u.count)}<small>usage${u.count===1?'':'s'}</small></strong>`}</div>`).join('')}</div>`;
 const actorCards=characters.filter(p=>!p.secondary).map(p=>{const own=rows.filter(e=>actorFor(e.actor)?.id===p.id);return {p,n:groupRows(own.filter(e=>e.kind!=='connaissance')).length};}).sort((a,b)=>b.n-a.n||a.p.name.localeCompare(b.p.name,'fr'));
 let home=header('Archives du Yuukan · Techniques','Encyclopédie des techniques','Explorez les capacités attestées en RP par famille et catégorie.',stat(entries.length,'Techniques attestées'));
 home+=`<nav class="tx-jumps" aria-label="Explorer"><a href="#familles">Familles et catégories</a><a href="#personnages-techniques">Fiches individuelles</a></nav>`;
 home+=section('Familles et catégories',`<div class="tx-families">${ordered(groups).map(([g,cats])=>`<div class="tx-family"><div class="tx-family-head"><h3>${link(base+slug(g)+'/',g)}</h3><span>${plural([...cats.values()].flat().length,'technique')}</span></div>${categoryCards(cats,g)}</div>`).join('')}</div>`,'familles');
 home+=section('Fiches techniques individuelles',`<div class="tx-characters">${actorCards.map(({p,n})=>`<a href="/personnages/${esc(p.id)}/techniques/">${portrait(p.name,p)}<span><strong>${esc(p.name)}</strong><small>${plural(n,'technique attestée','techniques attestées')}</small></span><span aria-hidden="true">›</span></a>`).join('')}</div>`,'personnages-techniques')+note;
 put(base,'Techniques',home);
 for(const [g,cats] of ordered(groups)){
  const gu=base+slug(g)+'/',list=[...cats.values()].flat();
  put(gu,g,crumbs([null,g])+header('Famille de techniques',g,'Parcourez les catégories et les usages attestés.',stat(list.length,'Techniques')+stat(cats.size,'Catégories'))+section('Catégories',categoryCards(cats,g))+note);
  for(const [c,items] of cats){
   const cu=gu+slug(c)+'/';
   const variants=c==='Katon'?['Classique','Hito','Shiro']:null;
   const variantNav=variants?'<div class="tx-categories">'+variants.map(v=>'<a class="tx-category" href="'+cu+slug(v)+'/">'+symbol(c)+'<span><strong>Katon '+esc(v)+'</strong><small>'+plural(items.filter(x=>x.variant===v).length,'technique')+'</small></span><span aria-hidden="true">›</span></a>').join('')+'</div>':'';
   put(cu,c,crumbs([gu,g],[null,c])+header(g,c,c==='Mokuton'?'Affinité héréditaire liée au clan Kirishitan.':c==='Katon'?'Affinité de base et ses variantes attestées.':'Techniques répertoriées dans les archives RP.',stat(items.length,'Techniques'),symbol(c))+(variants?section('Variantes du Katon',variantNav):catalog(items))+note);
   if(variants)for(const v of variants){const subset=items.filter(x=>x.variant===v);put(cu+slug(v)+'/','Katon '+v,crumbs([gu,g],[cu,c],[null,v])+header('Variante du Katon','Katon '+v,v==='Hito'?'Variante combinée du Katon.':v==='Shiro'?'Flammes blanches associées à Kitto Kyoko.':'Katon traditionnel, sans variante explicitement attestée.',stat(subset.length,'Techniques'),symbol(c))+catalog(subset)+note);}
   for(const x of items){
    const t=x.t,known=x.users.filter(u=>u.knowledge.length);
    // Preserve bookmarks created before named weapons were moved out of Kenjutsu.
    if(g==='Armes légendaires et uniques'&&key(t.category)==='kenjutsu'){
     const target=routes.get(t.id),old=base+'techniques-martiales/kenjutsu/'+t.id+'/';
     pages.set(old.slice(1)+'index.html',layout(t.name,'<h1>'+esc(t.name)+'</h1><p>Cette arme dispose désormais de sa propre catégorie.</p><p><a class="action" href="'+esc(target)+'">Voir la fiche de l’arme</a></p>',base).replace('</head>','<link rel="canonical" href="'+esc(target)+'"><meta http-equiv="refresh" content="0;url='+esc(target)+'"></head>'));
    }
    put(routes.get(t.id),t.name,crumbs([gu,g],[cu,c],[null,t.name])+header(c+(x.variant?' · '+x.variant:'')+(x.clan?' · Clan '+x.clan:''),t.name,rank(t),stat(x.active.length,'Utilisateurs associés')+stat(x.count,'Usages attestés'),symbol(c))+
      `<div class="tx-detail-layout"><div>${section('Description issue du RP',x.description?`<div class="tx-description">${esc(x.description)}</div>`:'<p class="tx-muted">Aucune description renseignée dans les archives.</p>')}${section('Utilisateurs associés','<p class="tx-muted">Classement par nombre d’interventions RP distinctes. Les copies et preuves d’un même usage ne sont comptées qu’une fois.</p>'+usersList(x.active))}${known.length?section('Connaissances attestées (hors compteur)',usersList(known,true)):''}</div><aside class="tx-related"><h2>Dans la même catégorie</h2>${items.filter(y=>y!==x).sort((a,b)=>b.count-a.count).slice(0,6).map(y=>`<a href="${routes.get(y.t.id)}">${symbol(c)}<span>${esc(y.t.name)}<small>${plural(y.count,'usage')}</small></span></a>`).join('')||'<p class="tx-muted">Aucune autre technique répertoriée.</p>'}<a class="tx-back" href="${cu}">Voir toute la catégorie →</a></aside></div>`+note);
   }
  }
 }
 for(const {p} of actorCards){
  const own=rows.filter(e=>actorFor(e.actor)?.id===p.id),uses=groupRows(own.filter(e=>e.kind!=='connaissance')),known=groupRows(own.filter(e=>e.kind==='connaissance'));
  const root='/personnages/'+p.id+'/techniques/';
  const personCrumbs=[['/personnages/'+p.id+'/',p.name],[root,'Fiche technique']];
  const personal=(list,title,id)=>{
   const items=list.map(x=>{const {group:g,category:c,variant,clan}=classifyTechnique(x.t,clans);return {...x,g,c,variant,clan,description:x.rows.find(e=>e.technique.description?.trim())?.technique.description||allById.get(x.t.id)?.find(e=>e.technique.description?.trim())?.technique.description||x.t.description||''};});
   if(!items.length)return section(title,'<p class="tx-muted">Aucune preuve intégrée pour cette rubrique.</p>',id);
   const scope=root+id+'/',families=new Map();
   for(const x of items){if(!families.has(x.g))families.set(x.g,new Map());const cats=families.get(x.g);if(!cats.has(x.c))cats.set(x.c,[]);cats.get(x.c).push(x);}
   const trail=[...personCrumbs,[root+'#'+id,title]];
   for(const [g,cats] of ordered(families)){
    const gu=scope+slug(g)+'/',familyItems=[...cats.values()].flat();
    put(gu,p.name+' · '+g,crumbs(...trail,[null,g])+header(p.name,g,title,stat(familyItems.length,'Techniques')+stat(cats.size,'Catégories'))+section('Catégories',categoryCards(cats,g,scope))+note);
    for(const [c,categoryItems] of ordered(cats)){
     const cu=gu+slug(c)+'/',variants=c==='Katon'?[...new Set(categoryItems.map(x=>x.variant||'Classique'))].sort((a,b)=>['Classique','Hito','Shiro'].indexOf(a)-['Classique','Hito','Shiro'].indexOf(b)):null;
     const nav=variants?'<div class="tx-categories">'+variants.map(v=>'<a class="tx-category" href="'+cu+slug(v)+'/">'+symbol(c)+'<span><strong>Katon '+esc(v)+'</strong><small>'+plural(categoryItems.filter(x=>(x.variant||'Classique')===v).length,'technique')+'</small></span><span aria-hidden="true">›</span></a>').join('')+'</div>':'';
     put(cu,p.name+' · '+c,crumbs(...trail,[gu,g],[null,c])+header(p.name+' · '+g,c,title,stat(categoryItems.length,'Techniques'),symbol(c))+(variants?section('Variantes du Katon',nav):catalog(categoryItems,{personal:true}))+note);
     if(variants)for(const v of variants){const subset=categoryItems.filter(x=>(x.variant||'Classique')===v);put(cu+slug(v)+'/',p.name+' · Katon '+v,crumbs(...trail,[gu,g],[cu,c],[null,v])+header(p.name+' · Variante du Katon','Katon '+v,title,stat(subset.length,'Techniques'),symbol(c))+catalog(subset,{personal:true})+note);}
    }
   }
   return section(title,`<div class="tx-families">${ordered(families).map(([g,cats])=>`<div class="tx-family"><div class="tx-family-head"><h3>${link(scope+slug(g)+'/',g)}</h3><span>${plural([...cats.values()].flat().length,'technique')}</span></div>${categoryCards(cats,g,scope)}</div>`).join('')}</div>`,id);
  };
  put(root,'Fiche technique : '+p.name,crumbs(['/personnages/'+p.id+'/',p.name],[null,'Fiche technique'])+header('Fiche technique individuelle',p.name,'Explorez les capacités et connaissances attestées par famille et catégorie.',stat(uses.length,'Techniques utilisées')+stat(known.length,'Connaissances attestées'),portrait(p.name,p))+'<nav class="tx-jumps" aria-label="Explorer"><a href="#capacites-utilisees">Capacités utilisées en RP</a><a href="#connaissances-attestees">Connaissances attestées</a></nav>'+personal(uses,'Capacités utilisées en RP','capacites-utilisees')+personal(known,'Connaissances attestées par le texte','connaissances-attestees')+note);
 }
}
