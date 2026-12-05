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
