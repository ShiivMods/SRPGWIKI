import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mean,scoreTotal,annual,validateData,isScore} from './model.mjs';
import {markdown,esc} from './markdown.mjs';
import {validateEditorialStructure,validatePublicProfile,legacyEditorialIds} from './editorial-validation.mjs';
import {editorialSource,renderEditorial,relationsHeader} from './editorial.mjs';
import {loadSecondary,renderSecondary} from './secondary.mjs';
import {readButton} from './reading.mjs';
import {renderNews} from './news.mjs';
import {loadGallery,renderGallery} from './gallery.mjs';
import {LOCAL,loadTechniques,techniquePages} from './techniques.mjs';
import {harmonizeReferences,referenceDate} from './chronology.mjs';
import {preCamp,postCamp,affiliationDisplay,validateAffiliations,catalogNavigation} from './character-catalog.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=path.join(root,'data','characters'), dist=path.join(root,'dist');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const exists=async p=>fs.access(p).then(()=>true,()=>false);
const method=await read(path.join(root,'data','methodology.json'));
// One canonical image per character ID, also for characters without a published profile.
const miniAvatars=new Map();
const miniExtensions=['webp','png','jpg','jpeg'];
for(const entry of (await fs.readdir(path.join(root,'assets','mini-avatars'),{withFileTypes:true}))){
 if(!entry.isFile())continue;
 const match=/^([a-z0-9]+(?:-[a-z0-9]+)*)\.(webp|png|jpg|jpeg)$/.exec(entry.name);
 if(!match)continue;
 const [,id,ext]=match,previous=miniAvatars.get(id);
 if(!previous||miniExtensions.indexOf(ext)<miniExtensions.indexOf(previous.split('.').at(-1)))miniAvatars.set(id,'/assets/mini-avatars/'+entry.name);
}
const characters=[];
for(const entry of await fs.readdir(dir,{withFileTypes:true})){
 if(!entry.isDirectory())continue;
 const folder=path.join(dir,entry.name),p=await read(path.join(folder,'profile.json'));
 if(p.id!==entry.name)throw new Error('Dossier incohérent : '+entry.name);
 const n=await read(path.join(folder,'narrative.json')),i=await read(path.join(folder,'ideology.json')),r=await read(path.join(folder,'relations.json')),refs=await read(path.join(folder,'references.json'));
 validateData(p,n,i,r,refs,method);
 validateAffiliations(p);
 const content=path.join(root,'content','characters',p.id+'.md'), hasContent=await exists(content);
 if(p.status==='validated'&&(!hasContent||mean(n.scores,method.criteria)===null||p.rpsStudied===null))throw new Error(p.name+': validation incomplète');
 let avatar=null;for(const ext of ['webp','png','jpg','jpeg'])if(await exists(path.join(root,'assets','avatars',p.id+'.'+ext))){avatar='/assets/avatars/'+p.id+'.'+ext;break;}
 let banner=null;for(const ext of ['webp','png','jpg','jpeg'])if(await exists(path.join(root,'assets','banners',p.id+'.'+ext))){banner='/assets/banners/'+p.id+'.'+ext;break;}
 const eraBanners=await Promise.all((n.eras||[]).map(async(_,j)=>{
  const filename=p.id+'-ere-'+(j+1)+'.webp';
  return await exists(path.join(root,'assets','banners','era',filename))?'/assets/banners/era/'+filename:null;
 }));
 characters.push({...p,n,i,r,refs,avatar,banner,eraBanners,miniAvatar:miniAvatars.get(p.id)??null,hasContent,content,score:mean(n.scores,method.criteria),scoreTotal:scoreTotal(n.scores,method.criteria)});
}
harmonizeReferences(characters);
characters.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const secondary=await loadSecondary(root,characters,miniAvatars);
for(const p of secondary)validateAffiliations(p);
const allCharacters=[...characters,...secondary];
const techniqueEvidence=await loadTechniques(root);
const statuses={pending:'Analyse à intégrer',review:'Analyse en cours de validation',validated:'Analyse validée'};
const nav=[['/','Accueil'],['/personnages/','Personnages'],...(LOCAL?[['/techniques/','Encyclopédie']]:[]),['/systeme-imperial/','Système Impérial'],['/calendrier/','Calendrier'],['/galerie/','Galerie']];
const layout=(title,body,current='')=>'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+' | Wiki SRPG</title><link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/charts.js"></script><script defer src="/assets/site.js"></script><script defer src="/assets/reading.js"></script></head><body><a class="skip" href="#main">Aller au contenu</a><header><div class="masthead"><a class="brand" href="/">SRPG <span>•</span> WIKI</a><span class="subtitle">Encyclopédie narrative</span></div><nav aria-label="Navigation principale">'+nav.map(([url,label])=>'<a href="'+url+'"'+(current===url?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav></header><main id="main">'+body+'</main></body></html>';
const avatar=p=>p.avatar?'<img class="portrait" src="'+p.avatar+'" width="150" height="350" alt="Portrait de '+esc(p.name)+'">':'<div class="portrait missing" role="img" aria-label="Portrait indisponible">Portrait<br>à ajouter</div>';
const characterBanner=p=>p.banner?'<figure class="character-banner"><img src="'+esc(p.banner)+'" alt="Illustration de '+esc(p.name)+'" decoding="async"></figure>':'';
// The chronology and the eight (or other number of) biography headings share their editorial order.
function illustrateBiography(html,p,toc){
 const eras=p.n.eras||[],images=p.eraBanners||[];
 if(!images.some(Boolean))return html;
 const biography=toc.findIndex(h=>h.id==='biographie'&&h.level===2);
 if(biography<0)return html;
 const subsequent=toc.slice(biography+1),next=subsequent.findIndex(h=>h.level<=2);
 const headings=(next<0?subsequent:subsequent.slice(0,next)).filter(h=>h.level===3);
 // Fail closed rather than attaching a picture to the wrong period.
 if(headings.length!==eras.length){console.warn(p.id+': illustrations des ères non intégrées (nombre de titres différent).');return html;}
 const marker='<div data-viz="eras"></div>',heading='<h2 id="biographie">';
 const start=html.indexOf(heading),first=html.indexOf('<h3 id="'+headings[0].id+'">',start);
 const markerAt=html.indexOf(marker,start);
 if(start<0||first<0||markerAt<0||markerAt>first)return html;
 const titleEnd=html.indexOf('</h2>',start);
 const timelineId='era-timeline-'+p.id;
 const image=(j,reading=false)=>'<a class="era-image'+(reading?' era-reading-image':'')+'" href="'+esc(images[j])+'" target="_blank" rel="noopener"'+(reading?'':' hidden')+' aria-label="'+esc('Agrandir : '+eras[j].label)+'"><img src="'+esc(images[j])+'" alt="'+esc(p.name+' : '+eras[j].label)+'" loading="lazy" decoding="async"></a>';
 const timeline='<div class="era-timeline" id="'+esc(timelineId)+'">'+eras.map((e,j)=>'<div class="era-card'+(images[j]?' has-era-image':'')+'"><span class="era-number">'+esc(e.id)+'</span><div><span class="era-period">'+esc(e.period)+(Number.isInteger(e.rps)?' · '+esc(e.rps)+' RPs':'')+'</span><strong>'+esc(e.label)+'</strong><p class="era-description">'+esc(e.description)+'</p>'+(images[j]?image(j):'')+'</div></div>').join('')+'</div>';
 const button='<button type="button" class="era-view-toggle" data-era-toggle="'+esc(p.id)+'" aria-label="Ères visuelles" aria-controls="'+esc(timelineId)+'" aria-pressed="false" hidden>Ères visuelles</button>';
 html=html.slice(0,titleEnd)+button+html.slice(titleEnd);
 html=html.replace(heading,'<h2 class="era-heading" id="biographie">');
 html=html.replace(marker,timeline);
 for(const [j,h] of headings.entries()){
  if(!images[j])continue;
  const at=html.indexOf('<h3 id="'+h.id+'">');
  if(at<0)continue;
  const end=html.indexOf('</h3>',at)+5;
  html=html.slice(0,end)+image(j,true)+html.slice(end);
 }
 return html;
}
const identityFields=p=>[['Sexe',p.sex],['Âge',p.age],['Taille',p.height],['Poids',p.weight],['Clan',p.clan],['Naissance',p.birth],['Statut',p.lifeStatus],['Appartenance',affiliationDisplay(p)],['Fonction',p.role],['Nindo',p.nindo]].filter(([,v])=>typeof v==='string'&&v.trim()).map(([label,v])=>'<dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd>').join('');
const score=p=>p.score===null?'Non renseignée':p.score.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 10';
const ageValue=p=>typeof p.age==='string'&&/^\s*\d+\s*ans\b/i.test(p.age)?parseInt(p.age,10):null;
const technicalLink=p=>LOCAL&&!p.secondary?'<p><a class="action" href="/personnages/'+p.id+'/techniques/">Fiche technique individuelle</a></p>':'';
const capabilities=p=>'<section id="capacites-connues"><h2>Capacités connues</h2>'+(p.capabilities?.length?'<dl class="capabilities">'+p.capabilities.map(([category,detail])=>'<dt>'+esc(category)+'</dt><dd>'+esc(detail)+'</dd>').join('')+'</dl><p class="capability-note">Inventaire non exhaustif établi à partir des RPs et de la biographie. Les capacités non documentées ne sont pas présumées absentes.</p>':'<p class="capability-note">Capacités non renseignées à ce jour.</p>')+'</section>';
const index=characters.map(p=>'<li class="index-entry" data-name="'+esc([p.name,...p.aliases].join(' ').toLowerCase())+'" data-sort-name="'+esc(p.name)+'" data-age="'+(ageValue(p)??'')+'" data-score="'+(p.scoreTotal??'')+'" data-origin="'+esc(preCamp(p))+'" data-camp="'+esc(postCamp(p))+'"'+(p.status==='pending'?'':' data-reading-entry="'+esc(p.id)+'"')+'><div class="index-name"><a href="/personnages/'+p.id+'/">'+esc(p.name)+'</a><span class="read-indicator" hidden></span></div><span>'+esc(p.status==='pending'?'À venir':[p.hasContent?affiliationDisplay(p):'À découvrir',p.age||'Âge inconnu',p.score===null?'Note non renseignée':score(p)].filter(Boolean).join(' · '))+'</span></li>').join('');
const pages=new Map();
const gallery=await loadGallery(root,characters,allCharacters);
pages.set('galerie/index.html',layout('Galerie',renderGallery(gallery),'/galerie/'));
if(LOCAL)techniquePages(techniqueEvidence,allCharacters,layout,pages);
const calendar=await fs.readFile(path.join(root,'content','calendrier.md'),'utf8');
pages.set('calendrier/index.html',layout('Calendrier','<article class="reading secondary-profile"><h1>Calendrier du Yuukan</h1>'+markdown(calendar,allCharacters).html+'</article>','/calendrier/'));
const imperialSource=await fs.readFile(path.join(root,'content','systeme-imperial.md'),'utf8');
const imperialData=await read(path.join(root,'data','lore','systeme-imperial.json'));
const imperialArticle=markdown(imperialSource,allCharacters);
const imperialToc='<nav class="toc" aria-label="Sommaire du Système Impérial"><h2>Sommaire</h2>'+imperialArticle.toc.map(h=>'<a class="depth-'+h.level+'" href="#'+h.id+'">'+esc(h.label)+'</a>').join('')+'</nav>';
const imperialHtml=renderEditorial(imperialArticle.html,{n:imperialData,r:{links:[]}},allCharacters);
pages.set('systeme-imperial/index.html',layout('Système Impérial','<div class="crumb"><a href="/">Accueil</a> / Système Impérial</div><div class="profile-layout"><aside class="profile-side">'+imperialToc+'</aside><article class="reading"><p class="kicker">Lore · Teikoku · An 8</p><h1>Système Impérial</h1>'+imperialHtml+'</article></div>','/systeme-imperial/'));
pages.set('index.html',layout('Accueil','<div class="home-layout"><section class="intro"><p class="kicker">Archives du Yuukan</p><h1>Wiki SRPG</h1><p class="lead">Une encyclopédie consacrée aux personnages, aux récits et à l’univers de Shinobi RPG.</p><p>Explorer les trajectoires individuelles, les idéologies et les relations qui façonnent le récit, en distinguant les sources des interprétations.</p><a class="action" href="/personnages/">Consulter les personnages →</a><section class="home-encyclopedia"><h2>Système Impérial</h2><p>Explorez les institutions de Teikoku, les ministres, les magistrats et le fonctionnement du pouvoir après le Kakusei.</p><a class="action" href="/systeme-imperial/">Consulter le Système Impérial →</a></section>'+(LOCAL?'<section class="home-encyclopedia"><h2>Encyclopédie des techniques</h2><p>Découvrez les techniques attestées dans les RPs, leurs affinités, leurs effets et leurs rangs, ainsi que les armes légendaires et uniques du Yuukan.</p><a class="action" href="/techniques/">Consulter l’encyclopédie →</a></section>':'')+'</section>'+renderNews(await read(path.join(root,'data','news.json')))+'</div>','/'));
pages.set('personnages/index.html',layout('Personnages','<p class="kicker">Encyclopédie</p><h1>Personnages</h1><p>Retrouvez les personnages de Shinobi RPG et leur histoire.</p>'+catalogNavigation(characters)+'<div class="catalog-tools"><div><label for="search">Rechercher un personnage</label><input id="search" type="search" placeholder="Nom ou surnom" autocomplete="off"></div><div id="catalog-sort-control"><label for="character-sort">Trier les personnages</label><select id="character-sort"><option value="name-asc">Ordre alphabétique (A–Z)</option><option value="name-desc">Ordre alphabétique (Z–A)</option><option value="age-asc">Âge (croissant)</option><option value="age-desc">Âge (décroissant)</option><option value="score-desc">Note narrative (décroissante)</option><option value="score-asc">Note narrative (croissante)</option></select></div></div><h2 id="catalog-results-title" class="catalog-results-title">Tous les personnages</h2><p id="reading-progress" class="reading-progress" hidden></p><p id="search-count" aria-live="polite"></p><ul class="index-list">'+index+'</ul><p id="catalog-empty" hidden>Aucun personnage ne correspond à cette sélection.</p>','/personnages/'));

for(const p of characters){
 if(p.status==='pending'){
  pages.set('personnages/'+p.id+'/index.html',layout(p.name,'<div class="crumb"><a href="/personnages/">Personnages</a> / '+esc(p.name)+'</div><article class="reading secondary-profile"><h1>'+esc(p.name)+'</h1><div id="identite" class="identity"><div class="identity-main">'+avatar(p)+'<div><p class="notice">À venir.</p></div></div></div>'+technicalLink(p)+'</article>','/personnages/'));
  continue;
 }
 const md=editorialSource(await (p.hasContent?fs.readFile(p.content,'utf8'):Promise.resolve('## Résumé\n\n*Cette fiche sera rédigée à partir des RPs sources.*')),p);
 if(p.hasContent){const legacy=legacyEditorialIds.has(p.id);validateEditorialStructure(md,p.name,{legacy});if(!legacy)validatePublicProfile(p,p.n);}
 const inlineVisuals=md.includes('[[viz:');
 // The editorial summary is placed before the visualizations, immediately after identity.
 const summaryHeading=/^#{1,6}\s+Résumé\s*$/im;
 const source=summaryHeading.test(md)?md:'## Résumé\n\n*Résumé à intégrer.*\n\n'+md;
 const article=markdown(source,allCharacters,p.id);
 const summary=article.toc.find(h=>h.id==='resume');
 const summaryIndex=article.toc.indexOf(summary);
 const following=article.toc.slice(summaryIndex+1).find(h=>h.level<=summary.level);
 const start=article.html.indexOf('<h'+summary.level+' id="resume">');
 const end=following?article.html.indexOf('<h'+following.level+' id="'+following.id+'">',start):article.html.length;
 const summaryHtml=article.html.slice(start,end).replace(/<div data-viz="era-counts"><\/div>/g,'');
 const restHtml=renderEditorial(illustrateBiography(article.html.slice(0,start)+article.html.slice(end),p,article.toc),p,allCharacters).replace(/<div data-viz="era-counts"><\/div>/g,'');
 const summaryIds=new Set([summary.id,...article.toc.slice(summaryIndex+1,following?article.toc.indexOf(following):undefined).map(h=>h.id)]);
 const linkHeading=h=>'<a class="depth-'+h.level+'" href="#'+h.id+'">'+esc(h.label)+'</a>';
 const toc='<nav class="toc" aria-label="Sommaire de la fiche"><h2>Sommaire</h2><a href="#identite">Identité</a>'+article.toc.filter(h=>summaryIds.has(h.id)).map(linkHeading).join('')+'<a href="#capacites-connues">Capacités connues</a>'+(inlineVisuals||!p.hasContent?'':'<a href="#visualisations">Visualisations</a>')+article.toc.filter(h=>!summaryIds.has(h.id)).map(linkHeading).join('')+(p.refs.length?'<a href="#references">Références RP</a>':'')+'</nav>';
 const keys=rows=>[...new Set(rows.flatMap(x=>Object.keys(x.values)))];
 const observed=rows=>rows.filter(x=>Number.isInteger(x.year)).map(x=>({...x,carried:[]}));
 const chartData={inlineVisuals,customCharts:p.n.charts||{},early:observed(p.n.early||[]),psychologyObserved:observed(p.n.psychology),relationsObserved:observed(p.r.timeline),ideologyObserved:observed(p.i.timeline),relationDetails:p.r.links,corpus:null,relationImportance:p.r.links.filter(x=>isScore(x.importance)).map(x=>({label:x.name||x.target,value:x.importance})),currentYear:p.i.currentYear??null,criteria:method.criteria.map(k=>({label:k,value:p.n.scores[k]??null})),axes:method.axes,current:p.i.current,ideology:annual(p.i.timeline,method.axes),psychology:annual(p.n.psychology,keys(p.n.psychology)),relations:annual(p.r.timeline,keys(p.r.timeline)),eras:{ideology:p.i.timeline.filter(x=>!Number.isInteger(x.year)),psychology:p.n.psychology.filter(x=>!Number.isInteger(x.year)),relations:p.r.timeline.filter(x=>!Number.isInteger(x.year))}};
 const json=JSON.stringify(chartData).replace(/</g,'\\u003c').replace(/&/g,'\\u0026');
 const refs=p.refs.length?'<section id="references"><h2>Références RP</h2><ol>'+p.refs.map(x=>'<li'+(x.id?' id="rp-'+esc(x.id)+'"':'')+'><a href="'+esc(x.url)+'">'+esc(x.title)+'</a>'+referenceDate(x)+'</li>').join('')+'</ol></section>':'';
 const relations=p.r.links.length&&!inlineVisuals?'<section><h2>Relations indexées</h2><ul>'+p.r.links.map(x=>{const target=allCharacters.find(y=>y.id===x.target);return '<li>'+(target?'<a href="/personnages/'+target.id+'/">'+esc(target.name)+'</a>':esc(x.name||x.target))+' : '+esc(x.description||'')+'</li>';}).join('')+'</ul></section>':'';
 pages.set('personnages/'+p.id+'/index.html',layout(p.name,'<div class="crumb"><a href="/personnages/">Personnages</a> / '+esc(p.name)+'</div><div class="profile-layout"><aside class="profile-side">'+toc+'</aside><article class="reading"><h1>'+esc(p.name)+'</h1>'+readButton(p.id)+'<div id="identite" class="identity"><div class="identity-main">'+avatar(p)+'<div><dl>'+(p.aliases.length?'<dt>Surnom(s)</dt><dd>'+esc(p.aliases.join(', '))+'</dd>':'')+identityFields(p)+(p.affiliationNote?'<dt>Précision sur les appartenances</dt><dd>'+esc(p.affiliationNote)+'</dd>':'')+(p.score===null?'':'<dt>Note narrative générale</dt><dd class="score">'+score(p)+'</dd>')+'</dl></div></div>' +relationsHeader(p,allCharacters,miniAvatars)+'</div>'+characterBanner(p)+(p.hasContent?'':'<p class="notice">Cette fiche ne comporte pas encore de biographie.</p>')+summaryHtml+capabilities(p)+technicalLink(p)+(p.hasContent&&!inlineVisuals?'<section id="visualisations"><h2>Visualisations</h2><div id="charts"></div></section>':'')+restHtml+'<script type="application/json" id="chart-data">'+json+'</script>'+relations+refs+readButton(p.id)+'</article></div>','/personnages/'));
}
for(const p of secondary){
 pages.set('personnages/'+p.id+'/index.html',layout(p.name,renderSecondary(p,allCharacters,identityFields,avatar),'/personnages/'));
}
// Build only after validating data. Existing archives are never copied.
await fs.rm(dist,{recursive:true,force:true});await fs.mkdir(dist,{recursive:true});
await fs.cp(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true,filter:s=>!s.endsWith('README.md')});
for(const [file,html] of pages){const dest=path.join(dist,file);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,html);}
await fs.writeFile(path.join(dist,'404.html'),layout('Page introuvable','<h1>Page introuvable</h1><p><a href="/">Revenir à l’accueil</a></p>'));
console.log('Wiki généré : '+pages.size+' pages, '+characters.length+' fiches principales, '+secondary.length+' fiches secondaires, '+characters.filter(p=>p.hasContent).length+' analyses intégrées.');
if(!process.argv.includes('--summary'))for(const p of characters.filter(p=>p.hasContent))console.log('  '+p.name+' : '+(p.rpsStudied??'ND')+' RPs, '+score(p));
