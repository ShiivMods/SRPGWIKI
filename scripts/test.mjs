import test from 'node:test';
import assert from 'node:assert/strict';
import {mean,scoreTotal,annual,slug} from './model.mjs';
import {markdown} from './markdown.mjs';
test('moyenne non pondérée et absence de note partielle',()=>{const keys=Array.from({length:12},(_,i)=>'c'+i),scores=Object.fromEntries(keys.map((k,i)=>[k,i===0?9:10]));assert.equal(mean(scores,keys),9.9);delete scores.c0;assert.equal(mean(scores,keys),null);});
test('report annuel, aucune date inventée pour les ères, aucune valeur avant observation',()=>{const rows=annual([{year:-2,values:{A:4}},{era:'Exil',values:{B:9}},{year:0,values:{A:8,B:3}}],['A','B']);assert.deepEqual(rows,[{year:-2,values:{A:4},carried:[]},{year:-1,values:{A:4},carried:['A']},{year:0,values:{A:8,B:3},carried:[]}]);});
test('liens de personnages et échappement HTML',()=>{const p={id:'kitto-kyoko',name:'Kitto Kyoko',aliases:['Kyoko']};const m=markdown('## Synthèse\n\nKyoko et <script>alert(1)</script>\n\n[RP](javascript:alert)',[p]);assert.match(m.html,/href="\/personnages\/kitto-kyoko\/"/);assert.match(m.html,/&lt;script&gt;/);assert.doesNotMatch(m.html,/href="javascript/);assert.equal(m.toc[0].id,'synthese');assert.equal(slug('Miwaku Kohana'),'miwaku-kohana');});
test('années dupliquées rejetées',()=>assert.throws(()=>annual([{year:0,values:{A:1}},{year:0,values:{A:2}}],['A'])));

import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {editorialSource,renderEditorial,relationsHeader} from './editorial.mjs';
test('le contenu éditorial est indépendant du personnage et du système',()=>{
 const source='## Résumé\n\nTexte de test.\n\n## Biographie\n\n[[viz:eras]]\n';
 assert.equal(editorialSource(source.replace(/\n/g,'\r\n')),source);
 const p={id:'exemple',name:'Exemple',n:{eras:[{id:'I',label:'Première période',period:'Date inconnue',description:'Texte de test.'}]},r:{links:[]}};
 const result=renderEditorial(markdown(source,[],p.id).html,p,[]);
 assert.match(result,/class="era-card"/);
 assert.match(result,/Date inconnue/);
 assert.doesNotMatch(result,/undefined RPs/);
 assert.equal(relationsHeader(p,[]),'');
});
test('le site compile et les fiches du catalogue existent',()=>{
 const root=fileURLToPath(new URL('../',import.meta.url));
 execFileSync(process.execPath,[fileURLToPath(new URL('./build.mjs',import.meta.url))],{cwd:root,encoding:'utf8'});
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 assert.match(index,/Kitto Kyoko/);
 const html=readFileSync(new URL('../dist/personnages/kitto-kyoko/index.html',import.meta.url),'utf8');
 assert.match(html,/id="resume"/);
 assert.match(html,/Kitto Kyoko/);
});

test('la fiche de Kyoko restitue la chronologie corrigée et la note harmonisée',()=>{
 const html=readFileSync(new URL('../dist/personnages/kitto-kyoko/index.html',import.meta.url),'utf8');
 const kohana=html.indexOf('id="la-rencontre-de-miwaku-kohana"'),desert=html.indexOf('id="les-anomalies-du-desert"');
 assert.ok(kohana>=0 && desert>kohana);
 assert.match(html,/<dt>Note narrative générale<\/dt><dd class="score">9,6 \/ 10<\/dd>/);
 assert.ok(html.indexOf('id="conclusion"')>=0 && html.indexOf('id="evaluation-narrative"')>html.indexOf('id="conclusion"'));
 assert.match(html,/data-viz="scores"/);
 assert.doesNotMatch(html,/Vérification du corpus|RPs étudiés/);
 const n=JSON.parse(readFileSync(new URL('../data/characters/kitto-kyoko/narrative.json',import.meta.url),'utf8'));
 const method=JSON.parse(readFileSync(new URL('../data/methodology.json',import.meta.url),'utf8'));
 assert.equal(mean(n.scores,method.criteria),9.6);
 assert.equal(Math.round(Object.values(n.scores).reduce((a,b)=>a+b,0)*10)/10,114.9);
});

test('navigation, tri et capacités connues sont présents dans le site généré',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 assert.match(index,/id="character-sort"/);
 for(const value of ['name-asc','name-desc','age-asc','age-desc','score-asc','score-desc'])assert.ok(index.includes('value="'+value+'"'));
 assert.match(index,/data-sort-name="Kitto Eiko" data-age="27" data-score="/);
 const fsDir=new URL('../dist/personnages/',import.meta.url);
 for(const id of ['chikara-manjiro','kitto-eiko','miwaku-kohana','red-monkey','uzumaki-miyuka','gaikotsu-mai','hidetakadan-borodari','kitto-jiken','chikara-shirona','hattori-masashi','kitto-kyoko','kaguya-emi']){
  const html=readFileSync(new URL(id+'/index.html',fsDir),'utf8');
  assert.match(html,/href="#capacites-connues"/);
  assert.match(html,/id="capacites-connues"/);
 }
 const eiko=readFileSync(new URL('kitto-eiko/index.html',fsDir),'utf8');
 assert.match(eiko,/Primum non nocere/);assert.match(eiko,/Kijiton/);
});

test('un mini-avatar canonique est partagé entre les fiches et les relations',()=>{
 const target={id:'kitto-eiko',name:'Kitto Eiko',miniAvatar:'/assets/mini-avatars/kitto-eiko.webp'};
 const registry=new Map([['kitto-eiko','/assets/mini-avatars/kitto-eiko.webp'],['kitto-hegi','/assets/mini-avatars/kitto-hegi.png']]);
 const groups=[{label:'Famille',targets:['kitto-eiko','kitto-hegi','kitto-shizure']}];
 const links=[{target:'kitto-eiko',name:'Kitto Eiko'},{target:'kitto-hegi',name:'Kitto Hegi'},{target:'kitto-shizure',name:'Kitto Shizure'}];
 for(const id of ['kitto-kyoko','kitto-jiken']){
  const html=relationsHeader({id,r:{groups,links}},[target],registry);
  assert.match(html,/href="\/personnages\/kitto-eiko\/"[^]*src="\/assets\/mini-avatars\/kitto-eiko.webp"/);
  assert.match(html,/src="\/assets\/mini-avatars\/kitto-hegi.png"/);
  assert.doesNotMatch(html,/href="\/personnages\/kitto-hegi\//);
  assert.match(html,/class="mini-missing"[^>]*>KS<\/span>/);
 }
});

import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {loadSecondary,renderSecondary} from './secondary.mjs';
test('une fiche secondaire utilise le mini-avatar canonique et reste accessible par les relations',async()=>{
 const root=mkdtempSync(path.join(tmpdir(),'srpg-secondary-'));
 try{
  mkdirSync(path.join(root,'data','secondary-characters'),{recursive:true});
  mkdirSync(path.join(root,'assets','avatars'),{recursive:true});
  const data={id:'exemple-secondaire',name:'Exemple secondaire',aliases:[],age:'25 ans',summary:'Rencontre avec Kitto Eiko.'};
  writeFileSync(path.join(root,'data','secondary-characters',data.id+'.json'),JSON.stringify(data));
  const primary=[{id:'kitto-eiko',name:'Kitto Eiko',aliases:[]}];
  const minis=new Map([[data.id,'/assets/mini-avatars/exemple-secondaire.webp']]);
  const secondary=await loadSecondary(root,primary,minis);
  assert.equal(secondary.length,1);assert.equal(secondary[0].miniAvatar,minis.get(data.id));
  const all=[...primary,...secondary];
  const html=renderSecondary(secondary[0],all,()=>'<dt>Âge</dt><dd>25 ans</dd>',()=>{throw Error('Portrait inattendu')});
  assert.match(html,/id="identite"/);assert.match(html,/id="resume"/);
  assert.match(html,/class="secondary-mini"/);assert.match(html,/href="\/personnages\/kitto-eiko\//);
  assert.doesNotMatch(html,/chart-data|Note narrative|capacites-connues/);
  const related=relationsHeader({r:{groups:[{label:'Relations',targets:[data.id]}],links:[{target:data.id,name:data.name}]}},all,minis);
  assert.match(related,/href="\/personnages\/exemple-secondaire\/"/);
  assert.equal((await loadSecondary(root,all,minis)).length,0);
 }finally{rmSync(root,{recursive:true,force:true});}
});

import {runInNewContext} from 'node:vm';
test('les articles principaux et secondaires proposent un statut de lecture, sans ajouter les secondaires au catalogue',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 assert.match(index,/data-reading-entry="kitto-kyoko"/);
 assert.doesNotMatch(index,/data-reading-entry="rihatsu-minori"/);
 for(const id of ['kitto-kyoko','rihatsu-minori']){
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  assert.equal((html.match(new RegExp('data-read-id="'+id+'"','g'))||[]).length,2);
  assert.match(html,/src="\/assets\/reading.js"/);
 }
});
test('le statut lu est réversible, persistant et synchronisé dans le navigateur',()=>{
 const script=readFileSync(new URL('../assets/reading.js',import.meta.url),'utf8');
 const storage=new Map();
 function mount(id,disabled=false){
  const button=()=>({dataset:{readId:id},hidden:true,nextElementSibling:{},setAttribute(k,v){this[k]=v;},addEventListener(k,fn){this[k]=fn;}});
  const buttons=[button(),button()], indicator={},entry={dataset:{readingEntry:id},querySelector:()=>indicator},progress={},events={};
  runInNewContext(script,{document:{querySelectorAll:s=>s.startsWith('.read-toggle')?buttons:[entry],querySelector:()=>progress},localStorage:{getItem:k=>{if(disabled)throw Error('disabled');return storage.get(k)??null;},setItem:(k,v)=>{if(disabled)throw Error('disabled');storage.set(k,v);}},window:{addEventListener:(k,fn)=>events[k]=fn}});
  return {buttons,indicator,progress,events};
 }
 const a=mount('kitto-kyoko');
 assert.equal(a.buttons[0]['aria-pressed'],'false');
 a.buttons[0].click();
 assert.equal(a.buttons[1]['aria-pressed'],'true');assert.equal(a.progress.textContent,'1 / 1 articles lus');
 const b=mount('kitto-kyoko');assert.equal(b.buttons[0]['aria-pressed'],'true');
 const c=mount('rihatsu-minori');assert.equal(c.buttons[0]['aria-pressed'],'false');c.buttons[0].click();
 b.buttons[1].click();a.events.storage({key:'srpgwiki:read:v1'});
 assert.equal(a.buttons[0]['aria-pressed'],'false');assert.equal(a.indicator.hidden,true);
 assert.equal(mount('rihatsu-minori').buttons[0]['aria-pressed'],'true');
 const d=mount('kitto-eiko',true);d.buttons[0].click();
 assert.equal(d.buttons[1]['aria-pressed'],'true');assert.match(d.buttons[0].nextElementSibling.textContent,/indisponible/);
});

test('aucune fiche principale ne présente le graphique de répartition des RPs',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 for(const [,id] of index.matchAll(/data-reading-entry="([^"]+)"/g)){
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/id="repartition-rps"|href="#repartition-rps"|data-viz="era-counts"|Répartition des RPs par ère/,id);
 }
});

import {harmonizeReferences,referenceDate} from './chronology.mjs';
test('les dates partagées sont recoupées sans écraser les divergences ni reconvertir les années',()=>{
 const original={id:'a',year:-4},characters=[{refs:[original,{id:'b',year:-20,dateStatus:'probable'},{id:'c',year:0},{id:'d',year:2}]},{refs:[{id:'a'},{id:'b'},{id:'c',year:1},{id:'d',dateStatus:'contradictoire',indexYear:2}]},{refs:[{id:'c'}]}];
 harmonizeReferences(characters);
 assert.equal(characters[1].refs[0].year,-4);assert.equal(characters[1].refs[0].dateStatus,'recoupee');
 assert.equal(characters[1].refs[1].year,undefined);assert.equal(characters[2].refs[0].year,undefined);
 assert.equal(characters[1].refs[3].year,undefined);assert.equal(original.year,-4);
 assert.match(referenceDate({year:-20,narratedYear:-5,dateStatus:'probable'}),/An -20 \(probable\).*an -5/);
});
test('le calendrier et les corrections chronologiques sont présents dans le site généré',()=>{
 const html=readFileSync(new URL('../dist/calendrier/index.html',import.meta.url),'utf8');
 assert.match(html,/Calendrier du Yuukan/);assert.match(html,/1923/);assert.match(html,/systeme-calendaire/);
 const miyuka=readFileSync(new URL('../dist/personnages/uzumaki-miyuka/index.html',import.meta.url),'utf8');
 assert.match(miyuka,/An -20 \(probable\)/);
 const sora=readFileSync(new URL('../dist/personnages/chikara-sora/index.html',import.meta.url),'utf8');
 assert.match(sora,/id="rp-2788"[^]*?An -4 \(recoupé\)/);
 const masashi=readFileSync(new URL('../dist/personnages/hattori-masashi/index.html',import.meta.url),'utf8');
 assert.match(masashi,/Index : an -37/);
});

test('les personnages à venir sont accessibles sans analyse ni statut de lecture',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 const manjiro=readFileSync(new URL('../dist/personnages/chikara-manjiro/index.html',import.meta.url),'utf8');
 for(const id of ['chikara-jundo','chikara-tensai','byakuren-renzo']){
  const url='/personnages/'+id+'/';
  assert.ok(index.includes('href="'+url+'"'),id);
  assert.ok(manjiro.includes('href="'+url+'"'),id);
  assert.ok(!index.includes('data-reading-entry="'+id+'"'),id);
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  assert.match(html,/À venir\./);
  assert.doesNotMatch(html,/chart-data|Note narrative générale|data-read-id=|id="capacites-connues"/);
 }
});


test('Kenshin conserve ses phases intra-annuelles sans doubler les points des graphiques',()=>{
 const ideology=JSON.parse(readFileSync(new URL('../data/characters/uzumaki-kenshin/ideology.json',import.meta.url),'utf8'));
 const narrative=JSON.parse(readFileSync(new URL('../data/characters/uzumaki-kenshin/narrative.json',import.meta.url),'utf8'));
 for(const rows of [ideology.timeline,narrative.psychology]){
  assert.equal(rows.length,7);
  for(const [year,first,last] of [[-4,'II','III'],[0,'IV','V']]){
   const earlier=rows.find(p=>p.historicalYear===year);
   assert.ok(earlier && earlier.year===null && earlier.era.startsWith(first+' '));
   const later=rows.filter(p=>p.year===year);
   assert.equal(later.length,1);
   assert.equal(later[0].era,last);
   assert.deepEqual(annual(rows,Object.keys(later[0].values)).find(p=>p.year===year).values,later[0].values);
  }
 }
});

test('le total narratif exact départage les moyennes arrondies et ne produit pas de note partielle',()=>{
 const keys=Array.from({length:12},(_,i)=>'c'+i);
 const a=Object.fromEntries(keys.map(k=>[k,9.5])),b={...a,c0:9.6};
 assert.equal(mean(a,keys),mean(b,keys));
 assert.equal(scoreTotal(a,keys),114);
 assert.equal(scoreTotal(b,keys),114.1);
 assert.equal(scoreTotal({...a,c0:null},keys),null);
 assert.equal(scoreTotal(Object.fromEntries(keys.map(k=>[k,10])),keys),120);
 assert.equal(scoreTotal(Object.fromEntries(keys.map(k=>[k,0])),keys),0);
});
test('le catalogue stocke le total sur 120 sans modifier la note affichée',()=>{
 const html=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 const row=html.match(/<li class="index-entry"[^>]*data-sort-name="Kitto Kyoko"[^>]*>[\s\S]*?<\/li>/)?.[0];
 assert.ok(row);
 assert.match(row,/data-score="114\.9"/);
 assert.match(row,/9,6 \/ 10/);
 assert.doesNotMatch(row,/114[,.]9\s*\/\s*120/);
});
test('tri des notes : ordre inverse exact des personnages notés, non notés toujours en bas',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 const entries=[...index.matchAll(/data-sort-name="([^"]*)" data-age="([^"]*)" data-score="([^"]*)"/g)].map(([,sortName,age,score])=>({dataset:{sortName,name:sortName,age,score}}));
 assert.ok(entries.length>20);
 const visible=[],callbacks={};
 const search={value:'',addEventListener(){}},sort={value:'score-asc',addEventListener(event,fn){callbacks[event]=fn;}};
 const list={append(row){const pos=visible.indexOf(row);if(pos!==-1)visible.splice(pos,1);visible.push(row);}};
 const selectors={'#search':search,'#search-count':{},'#character-sort':sort,'.index-list':list};
 const document={querySelector:s=>selectors[s]??null,querySelectorAll:s=>s==='.index-entry'?entries:[],documentElement:{style:{setProperty(){}}}};
 const window={addEventListener(){}};
 runInNewContext(readFileSync(new URL('../assets/site.js',import.meta.url),'utf8'),{document,window});
 const rated=()=>visible.filter(r=>r.dataset.score!=='');
 const checkMissing=()=>assert.ok(visible.slice(rated().length).every(r=>r.dataset.score===''));
 const asc=rated().slice();checkMissing();
 assert.ok(asc.every((r,i)=>!i||Number(asc[i-1].dataset.score)<=Number(r.dataset.score)));
 sort.value='score-desc';callbacks.change();checkMissing();
 assert.deepEqual(rated().map(r=>r.dataset.sortName),asc.slice().reverse().map(r=>r.dataset.sortName));
 sort.value='score-asc';callbacks.change();
 assert.deepEqual(rated().map(r=>r.dataset.sortName),asc.map(r=>r.dataset.sortName));
});

import {originClan,preCamp,postCamp,preCamps,camps,affiliationDisplay,validateAffiliations} from './character-catalog.mjs';
test('les appartenances sont explicites, distinctes du clan et normalisées',()=>{
 assert.deepEqual(preCamps,['Konoha','Kiri','Kumo','Nukenin','Civil','Rihatsu','Inconnu']);
 assert.deepEqual(camps,['Empire Teikoku','Rebellion','Royaume Hattori','Indépendant','Inconnu']);
 assert.equal(originClan({name:'Hattori Usagi',clan:'Uzumaki (origine) · Hattori (identité de couverture)'}),'Uzumaki');
 assert.equal(preCamp({name:'Hattori Usagi',preKakuseiCamp:'Kumo'}),'Kumo');
 assert.equal(preCamp({name:'Chikara Jundo'}),'Inconnu');
 assert.equal(postCamp({affiliation:'Kumo · Empire'}),'Inconnu');
 assert.equal(postCamp({postKakuseiCamp:'Royaume Hattori'}),'Royaume Hattori');
 assert.equal(affiliationDisplay({preKakuseiCamp:'Kumo',postKakuseiCamp:'Inconnu'}),'Kumo → Inconnu');
 assert.throws(()=>validateAffiliations({name:'Test',status:'validated',preKakuseiCamp:null,postKakuseiCamp:'Inconnu'}),/pré-Kakusei/);
 assert.throws(()=>validateAffiliations({name:'Test',preKakuseiCamp:'Hattori',postKakuseiCamp:'Inconnu'}),/pré-Kakusei/);
 assert.throws(()=>validateAffiliations({name:'Test',preKakuseiCamp:'Kumo',postKakuseiCamp:'Empire'}),/post-Kakusei/);
 assert.throws(()=>validateAffiliations({name:'Test',status:'review',preKakuseiCamp:null,postKakuseiCamp:'Inconnu'}),/pré-Kakusei/);
 assert.doesNotThrow(()=>validateAffiliations({name:'Test',status:'validated',preKakuseiCamp:'Inconnu',postKakuseiCamp:'Empire Teikoku'}));
 assert.doesNotThrow(()=>validateAffiliations({name:'Test',preKakuseiCamp:'Rihatsu',postKakuseiCamp:'Inconnu'}));
});
test('les deux modes et toutes les catégories figurent au catalogue sans duplication',()=>{
 const html=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 for(const mode of ['pre','post'])assert.match(html,new RegExp('data-catalog-mode="'+mode+'"'));
 assert.doesNotMatch(html,/data-catalog-(?:mode|panel)="scores"/);
 assert.equal((html.match(/data-catalog-mode=/g)||[]).length,2);
 for(const name of ['Hattori Chizue','Hattori Hidemi','Hattori Masashi','Miwaku Kazuko','Miwaku Soshi','Hattori Shina'])assert.match(html,new RegExp('data-sort-name="'+name+'"[^>]*data-camp="Royaume Hattori"'));
 for(const label of [...preCamps,...camps])assert.ok(html.includes('data-catalog-filter="'+label+'"'),label);
 assert.match(html,/data-sort-name="Hattori Usagi"[^>]*data-origin="Kumo" data-camp="Inconnu"/);
 assert.match(html,/data-sort-name="Gaikotsu Mai"[^>]*data-origin="Konoha" data-camp="Empire Teikoku"/);
 const names=[...html.matchAll(/data-sort-name="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(names).size,names.length);
});
test('navigation par époque : filtres, recherche et tri narratif conservé',()=>{
 const html=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 const entries=[...html.matchAll(/data-name="([^"]*)" data-sort-name="([^"]*)" data-age="([^"]*)" data-score="([^"]*)" data-origin="([^"]*)" data-camp="([^"]*)"/g)].map(([,name,sortName,age,score,origin,camp])=>({dataset:{name,sortName,age,score,origin,camp}}));
 assert.ok(entries.length>20);
 const button=dataset=>({dataset,setAttribute(k,v){this[k]=v},addEventListener(k,fn){this[k]=fn}});
 const modes=['pre','post'].map(catalogMode=>button({catalogMode}));
 const filters=[button({filterMode:'pre',catalogFilter:'Kumo'}),button({filterMode:'post',catalogFilter:'Empire Teikoku'}),button({filterMode:'post',catalogFilter:'Royaume Hattori'})];
 const panels=['pre','post'].map(catalogPanel=>({dataset:{catalogPanel}}));
 const search=button({}),sort=button({});search.value='';sort.value='name-asc';
 const visible=[],list={append(row){const i=visible.indexOf(row);if(i>=0)visible.splice(i,1);visible.push(row)}};
 const count={},sortControl={},heading={},empty={};
 const selectors={'#search':search,'#search-count':count,'#character-sort':sort,'.index-list':list,'#catalog-sort-control':sortControl,'#catalog-results-title':heading,'#catalog-empty':empty};
 const lists={'.index-entry':entries,'[data-catalog-mode]':modes,'[data-catalog-filter]':filters,'[data-catalog-panel]':panels};
 const document={querySelector:s=>selectors[s]??null,querySelectorAll:s=>lists[s]??[],documentElement:{style:{setProperty(){}}}};
 runInNewContext(readFileSync(new URL('../assets/site.js',import.meta.url),'utf8'),{document,window:{addEventListener(){}}});
 filters[0].click();assert.ok(entries.filter(x=>!x.hidden).every(x=>x.dataset.origin==='Kumo'));assert.ok(entries.some(x=>x.dataset.sortName==='Hattori Usagi'&&!x.hidden));
 modes[1].click();filters[1].click();assert.ok(entries.filter(x=>!x.hidden).every(x=>x.dataset.camp==='Empire Teikoku'));
 search.value='zzz-absent';search.input();assert.equal(empty.hidden,false);
 search.value='';search.input();filters[2].click();const kumoExpected=entries.filter(x=>x.dataset.camp==='Royaume Hattori').map(x=>x.dataset.sortName).sort();
 assert.deepEqual(entries.filter(x=>!x.hidden).map(x=>x.dataset.sortName).sort(),kumoExpected);
 for(const name of ['Hattori Chizue','Hattori Hidemi','Hattori Masashi','Miwaku Kazuko','Miwaku Soshi','Hattori Shina'])assert.ok(kumoExpected.includes(name),name+' : camp Kumo');
 sort.value='score-desc';sort.change();
 const rated=visible.filter(x=>x.dataset.score!=='');assert.ok(rated.every((x,i)=>!i||Number(rated[i-1].dataset.score)>=Number(x.dataset.score)));assert.ok(visible.slice(rated.length).every(x=>x.dataset.score===''));
 modes[0].click();assert.equal(sort.value,'score-desc');assert.ok(entries.every(x=>!x.hidden));
});

test('accueil : accès direct à l’encyclopédie',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/class="home-encyclopedia"[^]*?<a class="action" href="\/techniques\/">Consulter l’encyclopédie/);
 assert.match(html,/href="\/personnages\/">Consulter les personnages/);
 assert.ok(readFileSync(new URL('../dist/techniques/index.html',import.meta.url),'utf8').length>0);
});
test('Chihiro renvoie à la fiche canonique Miwaku Okasan',()=>{
 for(const id of ['miwaku-kazuko','miwaku-asae']){
  const data=JSON.parse(readFileSync(new URL('../data/characters/'+id+'/relations.json',import.meta.url),'utf8'));
  assert.ok(data.links.some(x=>x.target==='miwaku-okasan'&&x.name==='Miwaku Okasan'));
  assert.doesNotMatch(JSON.stringify(data),/"miwaku-chihiro"/);
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  assert.match(html,/href="\/personnages\/miwaku-okasan\/"[^]*?<span class="mini-name">Miwaku Okasan<\/span>/);
 }
});

import {validateEditorialStructure,validatePublicProfile,legacyEditorialIds} from './editorial-validation.mjs';
test('une analyse ne peut pas contenir de sections vides ou de titres frères dupliqués',()=>{
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\n### Ère II\n\nTexte.'),/section vide/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\nTexte.\n\n### Ère I\n\nAutre texte.'),/titre dupliqué/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Dernière période\n'),/section vide/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\nVers l\'an -14.\n\n#### Premier RP\n\nTexte.'),/ère réduite à une date/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\n#### Premier RP\n\nTexte.'),/ère sans introduction narrative/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\nAn 0.'),/ère réduite à une date/);
 assert.throws(()=>validateEditorialStructure('## Méthodologie\n\nTexte.'),/rubrique éditoriale publique/);
 assert.throws(()=>validateEditorialStructure('## Biographie\n\nLes métadonnées indiquent 17 ans.'),/note éditoriale publique/);
 assert.throws(()=>validatePublicProfile({name:'Test',affiliationNote:'Âge confirmé lors de la relecture.'},{eras:[]}),/annotation éditoriale/);
 assert.doesNotThrow(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\nVers l\'an -14, le personnage découvre une nouvelle façon de servir.\n\n#### Premier RP\n\nTexte.\n\n## Graphiques\n\n[[viz:eras]]'));
 assert.doesNotThrow(()=>validateEditorialStructure('## Biographie\n\n### Ère I\n\n#### Premier RP\n\nTexte.','Ancienne fiche',{legacy:true}));
});
test('Usagi : cinq ères uniques, chacune contenant son analyse',()=>{
 const source=readFileSync(new URL('../content/characters/hattori-usagi.md',import.meta.url),'utf8');
 const narrative=JSON.parse(readFileSync(new URL('../data/characters/hattori-usagi/narrative.json',import.meta.url),'utf8'));
 validateEditorialStructure(source,'Usagi');
 const html=readFileSync(new URL('../dist/personnages/hattori-usagi/index.html',import.meta.url),'utf8');
 for(const era of narrative.eras){
  const id=slug(era.label);
  assert.equal((html.match(new RegExp('<h3 id="'+id+'">','g'))||[]).length,1,era.label);
  assert.doesNotMatch(html,new RegExp('<h3 id="'+id+'-[0-9]+">'));
 }
});

test('audit des intégrations du 6 et 7 décembre : structure, références et biographie continue',()=>{
 // Older manually integrated analyses retain their original approved formatting.
 const legacy=legacyEditorialIds;
 const ids=readdirSync(new URL('../content/characters/',import.meta.url)).filter(name=>name.endsWith('.md')).map(name=>name.slice(0,-3)).filter(id=>!legacy.has(id));
 const method=JSON.parse(readFileSync(new URL('../data/methodology.json',import.meta.url),'utf8'));
 for(const id of ids){
  const read=name=>JSON.parse(readFileSync(new URL('../data/characters/'+id+'/'+name+'.json',import.meta.url),'utf8'));
  const p=read('profile'),n=read('narrative'),i=read('ideology'),r=read('relations'),refs=read('references');
  const source=readFileSync(new URL('../content/characters/'+id+'.md',import.meta.url),'utf8');
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  validateEditorialStructure(source,id);
  validatePublicProfile(p,n);
  assert.doesNotMatch(html,/<p>\s*(?:Vers\s+)?(?:l&#39;an|les ans|An)\s+[-−]?\d+(?:\s+(?:à|et)\s+[-−]?\d+)?\.?\s*<\/p>/i,id+' : date isolée');
  // Use explicit section boundaries, not a match ending at the first blank line.
  const body=source.slice(source.indexOf('## Biographie\n'),source.indexOf('\n## Personnalité'));
  assert.ok(body.startsWith('## Biographie')&&body.length>1000,id);
  for(const name of method.sections.filter(x=>x!=='Références'))assert.ok(source.includes('## '+name+'\n'),id+' : '+name);
  assert.equal(p.rpsStudied,refs.length,id);assert.equal(new Set(refs.map(x=>x.id)).size,refs.length,id);
  assert.equal(n.eras.reduce((s,e)=>s+e.rps,0),refs.length,id);
  for(const ref of refs){
   assert.ok(body.includes('#rp-'+ref.id+')'),id+' : RP '+ref.id);
   assert.ok(html.includes('id="rp-'+ref.id+'"'),id+' : ancre '+ref.id);
  }
  const rpHeadings=(body.match(/^#### .+$/gm)||[]).filter(h=>refs.some(ref=>h.slice(5)===ref.title));
  // Occasional thematic titles may coincide with an RP; forbid a systematic RP-by-RP structure.
  assert.ok(rpHeadings.length<3||rpHeadings.length<refs.length/2,id+' : biographie RP par RP');
  assert.equal(Object.keys(n.scores).length,method.criteria.length,id);
  assert.equal(Object.keys(i.current).length,method.axes.length,id);
  assert.ok(r.groups.every(g=>g.targets.every(t=>r.links.some(l=>l.target===t))),id);
  for(const marker of ['eras','psychology','radar','ideology-values','ideology-methods','network','relation-importance','scores'])assert.ok(source.includes('[[viz:'+marker+']]'),id+' : '+marker);
 }
});
test('les témoignages de Soshi complètent la fiche d’Usagi sans ajouter de faux RP',()=>{
 const r=JSON.parse(readFileSync(new URL('../data/characters/hattori-usagi/relations.json',import.meta.url),'utf8'));
 assert.ok(r.links.some(x=>x.target==='miwaku-soshi'));
 const usagi=readFileSync(new URL('../dist/personnages/hattori-usagi/index.html',import.meta.url),'utf8');
 const soshi=readFileSync(new URL('../dist/personnages/miwaku-soshi/index.html',import.meta.url),'utf8');
 assert.match(usagi,/href="\/personnages\/miwaku-soshi\//);
 assert.match(soshi,/stérilisée de force/);
 assert.match(soshi,/faux souvenirs/);
});

test('Saru, invocation de Kenshin, ne renvoie pas à Red Monkey',()=>{
 const red={id:'red-monkey',name:'Red Monkey',aliases:['Saru','Le Singe']};
 const k={id:'uzumaki-kenshin',name:'Uzumaki Kenshin',aliases:[],unlinkedAliases:['Saru']};
 const text='Saru et Red Monkey';
 const local=markdown(text,[red,k],k.id).html;
 assert.match(local,/<p>Saru et <a href="\/personnages\/red-monkey\/">Red Monkey<\/a><\/p>/);
 assert.match(markdown('Saru',[red,k],'miwaku-soshi').html,/<a href="\/personnages\/red-monkey\/">Saru<\/a>/);
});

test('le Système Impérial est accessible et ses schémas sont rendus',()=>{
 const html=readFileSync(new URL('../dist/systeme-imperial/index.html',import.meta.url),'utf8');
 const home=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(home,/href="\/systeme-imperial\//);
 assert.match(html,/href="\/systeme-imperial\/" aria-current="page"/);
 assert.match(html,/<h1>Système Impérial<\/h1>/);
 assert.match(html,/id="les-cinq-ministeres"/);
 assert.match(html,/id="le-vote-et-le-droit-de-veto"/);
 assert.match(html,/href="#les-magistrats"/);
 assert.match(html,/href="\/personnages\/mikito-tan\//);
 assert.match(html,/href="\/personnages\/hidetakadan-borodari\//);
 assert.match(html,/href="https:\/\/shinobi-rpg\.ovh\/3650\/p1\/l-assemblee-en-crise\.html#msg39357"/);
 assert.equal((html.match(/<figure class="editorial-diagram">/g)||[]).length,3);
 assert.doesNotMatch(html,/data-viz="imperial-/);
 assert.match(html,/Proposition à soumettre à l&#39;Empereur/);
 assert.doesNotMatch(html,/Institutions et informations à compléter|Ministère non identifié|Étude de cas/);
});

import {renderNews} from './news.mjs';
test('les nouveautés affichent cinq annonces au plus, triées par date, avec liens sûrs',()=>{
 const entries=Array.from({length:7},(_,i)=>({date:'2026-12-0'+(i+1),title:'Annonce '+(i+1),description:'<script>test</script>',href:'/personnages/'}));
 const html=renderNews(entries);
 assert.equal((html.match(/class="home-news-item"/g)||[]).length,5);
 assert.ok(html.indexOf('Annonce 7')<html.indexOf('Annonce 3'));
 assert.doesNotMatch(html,/Annonce 1|Annonce 2/);
 assert.match(html,/&lt;script&gt;/);
 assert.throws(()=>renderNews([{...entries[0],href:'//example.com/'}]));
 assert.throws(()=>renderNews([{...entries[0],date:'2026-02-31'}]));
 assert.match(renderNews([]),/Aucune nouveauté/);
});
test('l’accueil contient le panneau nouveautés et conserve ses liens éditoriaux',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/class="home-layout"[^]*class="intro"[^]*class="home-news"/);
 const count=(html.match(/class="home-news-item"/g)||[]).length;
 const news=JSON.parse(readFileSync(new URL('../data/news.json',import.meta.url),'utf8'));
 assert.equal(count,Math.min(5,news.length));
 assert.match(html,/href="\/systeme-imperial\//);
});


test('les nouveautés acceptent des groupes de liens internes et les annonces sans description',()=>{
 const date='2026-12-10';
 const html=renderNews([{date,title:'Bannières',links:[{label:'Akiko',href:'/personnages/gaikotsu-akiko/'},{label:'Mai',href:'/personnages/gaikotsu-mai/'}]},{date,title:'Fiches',links:[{label:'Daiki',href:'/personnages/kitto-daiki/'}]},{date,title:'Design'}]);
 assert.equal((html.match(/class="home-news-item"/g)||[]).length,3);
 assert.ok(html.indexOf('Bannières')<html.indexOf('Fiches')&&html.indexOf('Fiches')<html.indexOf('Design'));
 assert.match(html,/href="\/personnages\/gaikotsu-mai\/">Mai<\/a>/);
 assert.doesNotMatch(html,/undefined/);
 assert.throws(()=>renderNews([{date,title:'Test',links:[{label:'Unsafe',href:'//example.com/'}]}]));
 assert.throws(()=>renderNews([{date,title:'Test',links:[]}]));
 assert.match(renderNews([{date,title:'Test',links:[{label:'<script>',href:'/personnages/'}]}]),/&lt;script&gt;/);
});


test('sur mobile les nouveautés précèdent l’introduction, sans modifier la grille bureau',()=>{
 const css=readFileSync(new URL('../assets/style.css',import.meta.url),'utf8');
 assert.match(css,/\.home-layout\{display:grid;grid-template-columns:minmax\(0,760px\) minmax\(0,380px\)/);
 const mobile=css.match(/@media\(max-width:850px\)\{\.home-layout\{[^}]*\}\.home-layout>\.intro\{[^}]*\}\.home-layout>\.home-news\{[^}]*\}\}/)?.[0];
 assert.ok(mobile);
 assert.match(mobile,/grid-template-areas:"news" "intro"/);
 assert.match(mobile,/\.home-layout>\.intro\{grid-area:intro;/);
 assert.match(mobile,/\.home-layout>\.home-news\{grid-area:news;margin:0;/);
});


test('la cartographie conserve ses catégories et ne superpose pas les nœuds',()=>{
 const p={name:'Kitto Hegi',n:{},r:{network:Array.from({length:12},(_,i)=>({target:'p'+i,label:'Nom de personnage '+i,category:i%2?'Famille':'Institutions',x:310,y:315}))}};
 const html=renderEditorial('<div data-viz="network"></div>',p,[]);
 assert.match(html,/viewBox="0 0 720 488"/);assert.match(html,/Famille/);assert.match(html,/Institutions/);
 assert.doesNotMatch(html,/undefined|NaN/);
 const rects=[...html.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m=>m.slice(1).map(Number));
 assert.equal(rects.length,13);
 for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const [x,y,w,h]=rects[i],[a,b,c,d]=rects[j];assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'superposition de nœuds');}
});
test('les notes de travail des références ne sont pas publiées',()=>{
 assert.doesNotMatch(referenceDate({year:0,era:'IV',dateNote:'Âge FB, export JSON',indexYear:-15}),/FB|JSON/);
 assert.match(referenceDate({year:0,indexYear:-15}),/Index : an -15/);
});
test('les biographies restructurées conservent leurs sous-chapitres thématiques',()=>{
 for(const id of ["hattori-takai","la-pretresse","miwaku-kagero","kitto-hegi","chikara-sora","hattori-chizue","kirishitan-fumika","miwaku-genichi","miwaku-law","shinayaka-ayaki"]){
 const src=readFileSync(new URL('../content/characters/'+id+'.md',import.meta.url),'utf8');const bio=src.split(/^## Biographie\s*$/m)[1].split(/^## /m)[0];assert.match(bio,/^#### /m,id);
 }
});

test('Kyoko : huit triptyques dans la frise et sous les titres de la biographie',()=>{
 const html=readFileSync(new URL('../dist/personnages/kitto-kyoko/index.html',import.meta.url),'utf8');
 assert.match(html,/data-era-toggle="kitto-kyoko"[^>]*aria-controls="era-timeline-kitto-kyoko"/);
 assert.equal((html.match(/class="era-card has-era-image"/g)||[]).length,8);
 assert.equal((html.match(/class="era-image era-reading-image"/g)||[]).length,8);
 const bio=html.slice(html.indexOf('id="biographie"'),html.indexOf('id="personnalite"'));
 const headings=[...bio.matchAll(/<h3 id="[^"]+">.*?<\/h3><a class="era-image era-reading-image" href="([^"]+)"/g)];
 assert.equal(headings.length,8);
 for(let j=1;j<=8;j++){
  const image='/assets/banners/era/kitto-kyoko-ere-'+j+'.webp';
  assert.equal(headings[j-1][1],image);
  assert.equal(bio.split('src="'+image+'"').length-1,2);
  assert.ok(readFileSync(new URL('../dist'+image,import.meta.url)).length>0);
 }
 const other=readFileSync(new URL('../dist/personnages/kitto-eiko/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(other,/data-era-toggle=|era-reading-image/);
});
test('la bascule des ères est réversible et mémorisée sans masquer la biographie',()=>{
 const source=readFileSync(new URL('../assets/site.js',import.meta.url),'utf8');
 const storage=new Map();
 function mount(disabled=false){
  const button={dataset:{eraToggle:'kitto-kyoko'},hidden:true,setAttribute(k,v){this[k]=v},getAttribute(){return 'era-timeline-kitto-kyoko'},addEventListener(k,fn){this[k]=fn}};
  const images=Array.from({length:8},()=>({hidden:true})),descriptions=Array.from({length:8},()=>({hidden:false}));
  const timeline={classList:{toggle(){}},querySelectorAll:s=>s==='.era-image'?images:descriptions};
  const document={querySelector:()=>null,querySelectorAll:s=>s==='[data-era-toggle]'?[button]:[],getElementById:()=>timeline,documentElement:{style:{setProperty(){}}}};
  runInNewContext(source,{document,window:{addEventListener(){}},requestAnimationFrame:fn=>fn(),localStorage:{getItem:k=>{if(disabled)throw Error('disabled');return storage.get(k)},setItem:(k,v)=>{if(disabled)throw Error('disabled');storage.set(k,v)}}});
  return {button,images,descriptions};
 }
 const a=mount();assert.equal(a.button.hidden,false);assert.equal(a.button.textContent,'Ères visuelles');assert.ok(a.images.every(x=>x.hidden));
 a.button.click();assert.equal(a.button.textContent,'Vue textuelle');assert.equal(a.button['aria-pressed'],'true');assert.ok(a.images.every(x=>!x.hidden));assert.ok(a.descriptions.every(x=>x.hidden));
 const b=mount();assert.equal(b.button['aria-pressed'],'true');b.button.click();assert.ok(b.images.every(x=>x.hidden));assert.ok(b.descriptions.every(x=>!x.hidden));assert.equal(mount().button['aria-pressed'],'false');
 const c=mount(true);c.button.click();assert.equal(c.button['aria-pressed'],'true');
});

test('la galerie globale conserve les originaux, indexe les personnages et affiche les scènes récentes en premier',()=>{
 const html=readFileSync(new URL('../dist/galerie/index.html',import.meta.url),'utf8');
 const files=readdirSync(new URL('../assets/banners/galery/',import.meta.url)).filter(x=>/^\d+\.\d+\.webp$/.test(x)).sort((a,b)=>b.localeCompare(a,'fr',{numeric:true}));
 assert.ok(files.length>=20);
 const sources=[...html.matchAll(/class="gallery-image" href="(\/assets\/banners\/galery\/\d+\.\d+\.webp)"/g)].map(m=>m[1]);
 assert.deepEqual(sources,files.map(x=>'/assets/banners/galery/'+x));
 const metadata=JSON.parse(readFileSync(new URL('../data/gallery.json',import.meta.url),'utf8'));
 for(const name of files){assert.ok(readFileSync(new URL('../dist/assets/banners/galery/'+name,import.meta.url)).equals(readFileSync(new URL('../assets/banners/galery/'+name,import.meta.url))));assert.ok(metadata[name].characters.includes('Kitto Kyoko'));}
 assert.deepEqual(metadata['4.3.webp'].characters,['Kitto Kyoko','Uzumaki Sayuri','Kitto Seika','Kitto Kotaro','Kitto Sannae']);
 assert.deepEqual(metadata['8.2.webp'].characters,['Kitto Kyoko','Hattori Masashi','Miwaku Kazuko']);
 assert.match(html,/href="\/galerie\/" aria-current="page">Galerie/);
 assert.equal((html.match(/class="gallery-grid"/g)||[]).length,1);
 for(const sort of ['recent','old'])assert.ok(html.includes('value="'+sort+'"'));
 assert.match(html,/value="Hattori Masashi" data-gallery-filter/);
 assert.match(html,/class="gallery-dialog"/);
 assert.doesNotMatch(html,/data-gallery-rate=|value="rated"|gallery-rating/);
 assert.match(readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),/href="\/galerie\/">Galerie/);
});
