import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mean,annual,validateData,isScore} from './model.mjs';
import {markdown,esc} from './markdown.mjs';
import {editorialSource,renderEditorial,relationsHeader} from './editorial.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=path.join(root,'data','characters'), dist=path.join(root,'dist');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const exists=async p=>fs.access(p).then(()=>true,()=>false);
const method=await read(path.join(root,'data','methodology.json'));
const characters=[];
for(const entry of await fs.readdir(dir,{withFileTypes:true})){
 if(!entry.isDirectory())continue;
 const folder=path.join(dir,entry.name),p=await read(path.join(folder,'profile.json'));
 if(p.id!==entry.name)throw new Error('Dossier incohérent : '+entry.name);
 const n=await read(path.join(folder,'narrative.json')),i=await read(path.join(folder,'ideology.json')),r=await read(path.join(folder,'relations.json')),refs=await read(path.join(folder,'references.json'));
 validateData(p,n,i,r,refs,method);
 const content=path.join(root,'content','characters',p.id+'.md'), hasContent=await exists(content);
 if(p.status==='validated'&&(!hasContent||mean(n.scores,method.criteria)===null||p.rpsStudied===null))throw new Error(p.name+': validation incomplète');
 let avatar=null;for(const ext of ['webp','png','jpg','jpeg'])if(await exists(path.join(root,'assets','avatars',p.id+'.'+ext))){avatar='/assets/avatars/'+p.id+'.'+ext;break;}
 const miniAvatars={};for(const g of r.groups||[])for(const id of g.targets){if(!/^[a-z0-9-]+$/.test(id))continue;for(const ext of ['webp','png','jpg','jpeg'])if(await exists(path.join(root,'assets','mini-avatars',id+'.'+ext))){miniAvatars[id]='/assets/mini-avatars/'+id+'.'+ext;break;}}
 characters.push({...p,n,i,r,refs,avatar,miniAvatars,hasContent,content,score:mean(n.scores,method.criteria)});
}
characters.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const statuses={pending:'Analyse à intégrer',review:'Analyse en cours de validation',validated:'Analyse validée'};
const nav=[['/','Accueil'],['/personnages/','Personnages'],['/methodologie/','Méthodologie']];
const layout=(title,body,current='')=>'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+' | Wiki SRPG</title><link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/charts.js"></script><script defer src="/assets/site.js"></script></head><body><a class="skip" href="#main">Aller au contenu</a><header><div class="masthead"><a class="brand" href="/">SRPG <span>•</span> WIKI</a><span class="subtitle">Encyclopédie narrative</span></div><nav aria-label="Navigation principale">'+nav.map(([url,label])=>'<a href="'+url+'"'+(current===url?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav></header><main id="main">'+body+'</main><footer>Wiki communautaire indépendant de Shinobi RPG · Lecture seule · <a href="/methodologie/">Principes éditoriaux</a></footer></body></html>';
const avatar=p=>p.avatar?'<img class="portrait" src="'+p.avatar+'" width="150" height="350" alt="Portrait de '+esc(p.name)+'">':'<div class="portrait missing" role="img" aria-label="Portrait indisponible">Portrait<br>à ajouter</div>';
const identityFields=p=>[['Sexe',p.sex],['Âge',p.age],['Taille',p.height],['Poids',p.weight],['Clan',p.clan],['Naissance',p.birth],['Statut',p.lifeStatus],['Appartenance',p.affiliation],['Fonction',p.role],['Nindo',p.nindo]].filter(([,v])=>typeof v==='string'&&v.trim()).map(([label,v])=>'<dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd>').join('');
const score=p=>p.score===null?'Non renseignée':p.score.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 10';
const ageValue=p=>typeof p.age==='string'&&/^\s*\d+\s*ans\b/i.test(p.age)?parseInt(p.age,10):null;
const capabilities=p=>'<section id="capacites-connues"><h2>Capacités connues</h2>'+(p.capabilities?.length?'<dl class="capabilities">'+p.capabilities.map(([category,detail])=>'<dt>'+esc(category)+'</dt><dd>'+esc(detail)+'</dd>').join('')+'</dl><p class="capability-note">Inventaire non exhaustif établi à partir des RPs et de la biographie. Les capacités non documentées ne sont pas présumées absentes.</p>':'<p class="capability-note">Capacités non renseignées à ce jour.</p>')+'</section>';
const index=characters.map(p=>'<li class="index-entry" data-name="'+esc([p.name,...p.aliases].join(' ').toLowerCase())+'" data-sort-name="'+esc(p.name)+'" data-age="'+(ageValue(p)??'')+'" data-score="'+(p.score??'')+'"><a href="/personnages/'+p.id+'/">'+esc(p.name)+'</a><span>'+esc([p.hasContent?(p.affiliation||''):'À découvrir',p.age||'Âge inconnu',p.score===null?'Note non renseignée':score(p)].filter(Boolean).join(' · '))+'</span></li>').join('');
const pages=new Map();
pages.set('index.html',layout('Accueil','<section class="intro"><p class="kicker">Archives du Yuukan</p><h1>Wiki SRPG</h1><p class="lead">Une encyclopédie consacrée aux personnages, aux récits et à l’univers de Shinobi RPG.</p><p>Explorer les trajectoires individuelles, les idéologies et les relations qui façonnent le récit, en distinguant les sources des interprétations.</p><a class="action" href="/personnages/">Consulter les personnages →</a></section><section class="home-section"><h2>Les personnages</h2><p>Découvrez les parcours des personnages du Yuukan.</p><h2>Explorer à terme</h2><p>Chronologie, organisations, nations, événements, divinités, concepts, cartes, relations et index des RPs.</p><p><a href="/methodologie/">Découvrir la méthodologie commune</a></p></section>','/'));
pages.set('personnages/index.html',layout('Personnages','<p class="kicker">Encyclopédie</p><h1>Personnages</h1><p>Retrouvez les personnages de Shinobi RPG et leur histoire.</p><label for="search">Rechercher un personnage</label><input id="search" type="search" placeholder="Nom ou surnom" autocomplete="off"><label for="character-sort">Trier les personnages</label><select id="character-sort"><option value="name-asc">Ordre alphabétique (A–Z)</option><option value="name-desc">Ordre alphabétique (Z–A)</option><option value="age-asc">Âge (croissant)</option><option value="age-desc">Âge (décroissant)</option><option value="score-desc">Note narrative (décroissante)</option><option value="score-asc">Note narrative (croissante)</option></select><p id="search-count" aria-live="polite"></p><ul class="index-list">'+index+'</ul>','/personnages/'));
const list=arr=>'<ol>'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
pages.set('methodologie/index.html',layout('Méthodologie','<article class="reading"><h1>Méthodologie des analyses</h1><h2>Rigueur narrative</h2><p>Les faits établis dans les RPs, les perceptions des personnages, les interprétations, les hypothèses et les incertitudes sont distingués. Les projets d’épilogue sont exclus du corpus publié. Aucune conclusion n’est présumée. Le rôle de chaque personnage est apprécié selon le contexte réel, sans centrage systématique ni anonymisation.</p><h2>Axes idéologiques</h2>'+list(method.axes)+'<p>Chaque axe est noté sur 10. Les années sans observation reprennent la dernière valeur connue, sans inventer une année pour une ère non datée. Une valeur reportée est une convention graphique, non une affirmation narrative.</p><h2>Critères narratifs</h2>'+list(method.criteria)+'<p>Moyenne arithmétique non pondérée des douze critères, arrondie au dixième. Une note incomplète ne produit pas de moyenne. Le nombre de RPs, la puissance, le statut politique et l’absence de conclusion ne sont pas des avantages ni des pénalités.</p><h2>Organisation des analyses</h2>'+list(method.sections)+'</article>','/methodologie/'));

for(const p of characters){
 const md=editorialSource(await (p.hasContent?fs.readFile(p.content,'utf8'):Promise.resolve('## Résumé\n\n*Cette fiche sera rédigée à partir des RPs sources.*')),p);
 const inlineVisuals=md.includes('[[viz:');
 // The editorial summary is placed before the visualizations, immediately after identity.
 const summaryHeading=/^#{1,6}\s+Résumé\s*$/im;
 const source=summaryHeading.test(md)?md:'## Résumé\n\n*Résumé à intégrer.*\n\n'+md;
 const article=markdown(source,characters,p.id);
 const summary=article.toc.find(h=>h.id==='resume');
 const summaryIndex=article.toc.indexOf(summary);
 const following=article.toc.slice(summaryIndex+1).find(h=>h.level<=summary.level);
 const start=article.html.indexOf('<h'+summary.level+' id="resume">');
 const end=following?article.html.indexOf('<h'+following.level+' id="'+following.id+'">',start):article.html.length;
 const summaryHtml=article.html.slice(start,end);
 const restHtml=renderEditorial(article.html.slice(0,start)+article.html.slice(end),p,characters);
 const summaryIds=new Set([summary.id,...article.toc.slice(summaryIndex+1,following?article.toc.indexOf(following):undefined).map(h=>h.id)]);
 const linkHeading=h=>'<a class="depth-'+h.level+'" href="#'+h.id+'">'+esc(h.label)+'</a>';
 const toc='<nav class="toc" aria-label="Sommaire de la fiche"><h2>Sommaire</h2><a href="#identite">Identité</a>'+article.toc.filter(h=>summaryIds.has(h.id)).map(linkHeading).join('')+'<a href="#capacites-connues">Capacités connues</a>'+(inlineVisuals||!p.hasContent?'':'<a href="#visualisations">Visualisations</a>')+article.toc.filter(h=>!summaryIds.has(h.id)).map(linkHeading).join('')+(p.refs.length?'<a href="#references">Références RP</a>':'')+'</nav>';
 const keys=rows=>[...new Set(rows.flatMap(x=>Object.keys(x.values)))];
 const observed=rows=>rows.filter(x=>Number.isInteger(x.year)).map(x=>({...x,carried:[]}));
 const chartData={inlineVisuals,customCharts:p.n.charts||{},early:observed(p.n.early||[]),psychologyObserved:observed(p.n.psychology),ideologyObserved:observed(p.i.timeline),relationDetails:p.r.links,corpus:null,eraCounts:p.n.eras??[],relationImportance:p.r.links.filter(x=>isScore(x.importance)).map(x=>({label:x.name||x.target,value:x.importance})),currentYear:p.i.currentYear??null,criteria:method.criteria.map(k=>({label:k,value:p.n.scores[k]??null})),axes:method.axes,current:p.i.current,ideology:annual(p.i.timeline,method.axes),psychology:annual(p.n.psychology,keys(p.n.psychology)),relations:annual(p.r.timeline,keys(p.r.timeline)),eras:{ideology:p.i.timeline.filter(x=>!Number.isInteger(x.year)),psychology:p.n.psychology.filter(x=>!Number.isInteger(x.year)),relations:p.r.timeline.filter(x=>!Number.isInteger(x.year))}};
 const json=JSON.stringify(chartData).replace(/</g,'\\u003c').replace(/&/g,'\\u0026');
 const refs=p.refs.length?'<section id="references"><h2>Références RP</h2><ol>'+p.refs.map(x=>'<li'+(x.id?' id="rp-'+esc(x.id)+'"':'')+'><a href="'+esc(x.url)+'">'+esc(x.title)+'</a>'+(Number.isInteger(x.year)?' · An '+x.year:'')+(x.era?' · '+esc(x.era):'')+'</li>').join('')+'</ol></section>':'';
 const relations=p.r.links.length&&!inlineVisuals?'<section><h2>Relations indexées</h2><ul>'+p.r.links.map(x=>{const target=characters.find(y=>y.id===x.target);return '<li>'+(target?'<a href="/personnages/'+target.id+'/">'+esc(target.name)+'</a>':esc(x.name||x.target))+' : '+esc(x.description||'')+'</li>';}).join('')+'</ul></section>':'';
 pages.set('personnages/'+p.id+'/index.html',layout(p.name,'<div class="crumb"><a href="/personnages/">Personnages</a> / '+esc(p.name)+'</div><div class="profile-layout"><aside class="profile-side">'+toc+'</aside><article class="reading"><h1>'+esc(p.name)+'</h1><div id="identite" class="identity"><div class="identity-main">'+avatar(p)+'<div><dl>'+(p.aliases.length?'<dt>Surnom(s)</dt><dd>'+esc(p.aliases.join(', '))+'</dd>':'')+identityFields(p)+(p.affiliationNote?'<dt>Précision sur les appartenances</dt><dd>'+esc(p.affiliationNote)+'</dd>':'')+(p.score===null?'':'<dt>Note narrative générale</dt><dd class="score">'+score(p)+'</dd>')+'</dl></div></div>'+relationsHeader(p,characters)+'</div>'+(p.hasContent?'':'<p class="notice">Cette fiche ne comporte pas encore de biographie.</p>')+summaryHtml+capabilities(p)+(p.hasContent&&!inlineVisuals?'<section id="visualisations"><h2>Visualisations</h2><div id="charts"></div></section>':'')+restHtml+'<script type="application/json" id="chart-data">'+json+'</script>'+relations+refs+'</article></div>','/personnages/'));
}
// Build only after validating data. Existing archives are never copied.
await fs.rm(dist,{recursive:true,force:true});await fs.mkdir(dist,{recursive:true});
await fs.cp(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true,filter:s=>!s.endsWith('README.md')});
for(const [file,html] of pages){const dest=path.join(dist,file);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,html);}
await fs.writeFile(path.join(dist,'404.html'),layout('Page introuvable','<h1>Page introuvable</h1><p><a href="/">Revenir à l’accueil</a></p>'));
console.log('Wiki généré : '+pages.size+' pages, '+characters.length+' fiches, '+characters.filter(p=>p.hasContent).length+' analyses intégrées.');
for(const p of characters.filter(p=>p.hasContent))console.log('  '+p.name+' : '+(p.rpsStudied??'ND')+' RPs, '+score(p));
