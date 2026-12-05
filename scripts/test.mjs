import test from 'node:test';
import assert from 'node:assert/strict';
import {mean,annual,slug} from './model.mjs';
import {markdown} from './markdown.mjs';
test('moyenne non pondérée et absence de note partielle',()=>{const keys=Array.from({length:12},(_,i)=>'c'+i),scores=Object.fromEntries(keys.map((k,i)=>[k,i===0?9:10]));assert.equal(mean(scores,keys),9.9);delete scores.c0;assert.equal(mean(scores,keys),null);});
test('report annuel, aucune date inventée pour les ères, aucune valeur avant observation',()=>{const rows=annual([{year:-2,values:{A:4}},{era:'Exil',values:{B:9}},{year:0,values:{A:8,B:3}}],['A','B']);assert.deepEqual(rows,[{year:-2,values:{A:4},carried:[]},{year:-1,values:{A:4},carried:['A']},{year:0,values:{A:8,B:3},carried:[]}]);});
test('liens de personnages et échappement HTML',()=>{const p={id:'kitto-kyoko',name:'Kitto Kyoko',aliases:['Kyoko']};const m=markdown('## Synthèse\n\nKyoko et <script>alert(1)</script>\n\n[RP](javascript:alert)',[p]);assert.match(m.html,/href="\/personnages\/kitto-kyoko\/"/);assert.match(m.html,/&lt;script&gt;/);assert.doesNotMatch(m.html,/href="javascript/);assert.equal(m.toc[0].id,'synthese');assert.equal(slug('Miwaku Kohana'),'miwaku-kohana');});
test('années dupliquées rejetées',()=>assert.throws(()=>annual([{year:0,values:{A:1}},{year:0,values:{A:2}}],['A'])));

import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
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

import {countEraReferences,renderEraCounts} from './era-counts.mjs';
test('répartition par ère : références explicites, datation unique, ambiguïtés et doublons',()=>{
 const eras=[{id:'I',label:'Début',period:'Ans -4 à -2'},{id:'II',label:'Suite',period:'Ans -2 à 0'},{id:'III',label:'Fin',period:'An 8'}];
 const refs=[{id:'1',era:'Ère I',year:-2},{id:'2',year:-3},{id:'3',year:-2},{id:'4',era:'II'},{id:'5',year:8},{id:'5',year:8},{id:'6',year:6},{id:'7',era:'Souvenir',year:-3}].map(r=>({...r,title:r.id,url:'https://example.com/'+r.id}));
 const result=countEraReferences(eras,refs);
 assert.deepEqual(result.rows.map(e=>e.rps),[2,1,1]);
 assert.equal(result.total,7);assert.equal(result.unassigned.length,3);
 assert.match(renderEraCounts(result),/4 \/ 7 références distinctes classées/);
 assert.doesNotMatch(renderEraCounts(result),/NaN|undefined|>ND</);
});
test('les fiches principales disposent toutes de la répartition des RPs',()=>{
 const index=readFileSync(new URL('../dist/personnages/index.html',import.meta.url),'utf8');
 for(const [,id] of index.matchAll(/data-reading-entry="([^"]+)"/g)){
  const html=readFileSync(new URL('../dist/personnages/'+id+'/index.html',import.meta.url),'utf8');
  assert.equal((html.match(/id="repartition-rps"/g)||[]).length,1,id);
  assert.match(html,/href="#repartition-rps"/);
 }
 for(const [id,counts] of [['chikara-sora',[6,8,6,2,1]],['kirishitan-fumika',[4,8,3,3,2]]]){
  const n=JSON.parse(readFileSync(new URL('../data/characters/'+id+'/narrative.json',import.meta.url),'utf8'));
  const r=JSON.parse(readFileSync(new URL('../data/characters/'+id+'/references.json',import.meta.url),'utf8'));
  const result=countEraReferences(n.eras,r);
  assert.deepEqual(result.rows.map(e=>e.rps),counts);assert.equal(result.unassigned.length,0);
 }
});
