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
test('la compilation produit la fiche complète de Kyoko et son résumé',()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  execFileSync(process.execPath,[fileURLToPath(new URL('./build.mjs',import.meta.url))],{cwd:root,encoding:'utf8'});
  const html=readFileSync(new URL('../dist/personnages/kitto-kyoko/index.html',import.meta.url),'utf8');
  assert.match(html,/9,6 \/ 10/);
  assert.match(html,/83<\/dd>/);
  assert.match(html,/Kitto Kyoko grandit/);
  assert.match(html,/sans parvenir à se libérer du sien/);
  assert.ok(html.indexOf('id="resume"')<html.indexOf('class="era-timeline"'));
  assert.doesNotMatch(html,/Vérification du corpus|État de validation de l'analyse/);
  assert.match(html,/class="relationship-header"/);
  assert.match(html,/data-viz="psychology"/);
  assert.match(html,/Cartographie des relations/);
  assert.doesNotMatch(html,/Fiche préparatoire : aucune analyse originale intégrée/);
});

import {editorialSource} from './editorial.mjs';
test('la projection de Kyoko fonctionne avec les fins de ligne Windows et Unix',()=>{
  const source=readFileSync(new URL('../content/characters/kitto-kyoko.md',import.meta.url),'utf8').replace(/\r\n?/g,'\n');
  const p={id:'kitto-kyoko'};
  const expected=editorialSource(source,p);
  assert.ok(expected.includes('[[viz:eras]]'));
  assert.ok(expected.includes('[[viz:scores]]'));
  assert.equal(editorialSource(source.replace(/\n/g,'\r\n'),p),expected);
  assert.equal(editorialSource(source.replace(/\n/g,'\r'),p),expected);
});
