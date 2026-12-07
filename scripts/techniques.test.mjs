import test from 'node:test';
import assert from 'node:assert/strict';
import {collectArchives,techniquesInMessage,validateEvidence,groupFor,associatedUsers,classifyTechnique,rankOrder} from './techniques-core.mjs';
const make=(id)=>'<fieldset class="leMessage text-justify" id="msg'+id+'"><input id="urlMessage'+id+'" value="https://shinobi-rpg.ovh/999999/p1/exemple.html"><div class="JutsuUsed"><ul><li onclick="x.find(\'.technique-900001\')" title="Katon, Exemple fictif &#013; Rang C"><img src="/image/exemple.png"></li></ul><div class="techniques"><div class="technique technique-900001"><div class="text">Description fictive.</div></div></div></div></fieldset>';
test('published declarations only; no selector import',()=>{assert.equal(techniquesInMessage(make(1))[0].id,'900001');assert.equal(techniquesInMessage('<select><option>Rang S | Secret</option></select>').length,0);assert.equal(techniquesInMessage(make(1)+make(2)).length,0);});
test('deduplication and exact author binding',()=>{const x={id:'msg1',author:'Personnage test',profile:'/profil/999999/Test',rawHtml:make(1)};const z={id:'msg2',author:'Autre personnage',profile:'/profil/999998/Autre',rawHtml:make(2)};const a=collectArchives([{messages:[x,z,x,{...x,id:'msg3'}]}]);assert.equal(a.observations.length,2);assert.equal(a.observations[0].actor.name,'Personnage test');assert.equal(a.observations[1].actor.name,'Autre personnage');assert.equal(a.observations[0].technique.description,'Description fictive.');assert.equal(a.observations[0].url.endsWith('#Msg1'),true);});
test('merged export left for manual review',()=>{const a=collectArchives([{url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',messages:[{id:2,author:'Autre personnage',techniques:['Texte fusionné']}]}]);assert.equal(a.observations.length,0);assert.equal(a.review.length,1);});
test('verified text only and strict sources',()=>{const e={kind:'connaissance',actor:{name:'Test'},message:'1',url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{name:'Exemple',category:'Katon'},note:'Preuve fictive'};assert.throws(()=>validateEvidence([e]));assert.equal(validateEvidence([{...e,reviewed:true}]).length,1);assert.throws(()=>validateEvidence([{...e,reviewed:true,url:'https://example.com/999999/p1/exemple.html'}]));assert.equal(groupFor('Katon'),'Affinités de base');assert.equal(groupFor('Clan inconnu'),'Autres catégories');});
test('users sorted by unique RP messages, knowledge excluded',()=>{const e=(name,id,msg,kind='usage-rp')=>({actor:{name,profileId:id},message:msg,kind});const x=e('Zeta','1','10');const a=associatedUsers([e('Alpha','2','20'),x,x,e('Zeta',null,'10','usage-texte'),e('Zeta','1','11'),e('Connaisseur','3','12','connaissance'),e('Alpha','2','21','connaissance')]);assert.deepEqual(a.map(u=>[u.actor.name,u.count]),[['Zeta',2],['Alpha',1],['Connaisseur',0]]);});
test('full page: only message content, correctly attributed',()=>{const html='<div class="unMessageComplet flex"><a id="pseudo" href="/profil/123/Fictif"><span>Fictif</span><span>Alpha</span></a>'+make(1)+'</div><select><option>Secret</option></select>';const a=collectArchives([{rawHtml:html}]);assert.equal(a.observations.length,1);assert.equal(a.observations[0].actor.profileId,'123');});

test('affinity families and Katon variants',()=>{for(const c of ['Doton','Futon','Katon','Raiton','Suiton'])assert.equal(groupFor(c),'Affinités de base');assert.deepEqual(classifyTechnique({category:'Mokuton',name:'Test'},['Kirishitan']),{category:'Mokuton',group:'Affinités rares ou héréditaires',variant:null,clan:'Kirishitan'});assert.equal(classifyTechnique({category:'Katon-Hito',name:'Test'}).variant,'Hito');assert.equal(classifyTechnique({category:'Raiton',name:'[U] Katon Shiro'}).category,'Katon');assert.equal(classifyTechnique({category:'Raiton',name:'[U] Katon Shiro'}).variant,'Shiro');assert.deepEqual(['Kinjutsu','Rang S','Rang A','Rang D','Rang C','Rang B','Talent'].sort((a,b)=>rankOrder(a)-rankOrder(b)),['Rang D','Rang C','Rang B','Rang A','Rang S','Kinjutsu','Talent']);});

 test('additional attested affinities and clan categories',()=>{for(const category of ['Meiton','Kijiton','Mokuton'])assert.equal(groupFor(category),'Affinités rares ou héréditaires');assert.equal(groupFor('Kugutsu'),'Techniques spécialisées');assert.equal(groupFor('Abura'),'Capacités héréditaires');});

import {techniquePages} from './techniques.mjs';
test('full effects are readable outside the detail link, including individual profiles',()=>{
 const description='Effet fictif. '.repeat(60)+'Fin intégrale <test>.';
 const rows=validateEvidence([{kind:'usage-rp',actor:{name:'Personnage Test',profileId:'999999'},message:'1',url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:'900001',category:'Doton',name:'Exemple fictif',rank:'Rang C',description}}]);
 const pages=new Map(),characters=[{id:'personnage-test',name:'Personnage Test',aliases:[],profileUrl:'https://shinobi-rpg.ovh/profil/999999/Test'}];
 techniquePages(rows,characters,(_,body)=>'<head></head>'+body,pages);
 const category=pages.get('techniques/affinites-de-base/doton/index.html');
 const personal=pages.get('personnages/personnage-test/techniques/index.html');
 assert.ok(category.includes('<article class="tx-card"'));
 assert.ok(category.includes('Fin intégrale &lt;test&gt;.'));
 assert.ok(category.includes('class="tx-detail-link"'));
 assert.ok(category.indexOf('class="tx-effect"')<category.indexOf('class="tx-detail-link"'));
 assert.ok(!personal.includes('<article class="tx-card"'));
 assert.ok(pages.get('personnages/personnage-test/techniques/capacites-utilisees/affinites-de-base/doton/index.html').includes('Fin intégrale &lt;test&gt;.'));
 assert.ok(!category.includes('<a class="tx-card"'));
});

test('secondary characters remain associated users but have no individual technical page',()=>{
 const rows=validateEvidence([{kind:'usage-rp',actor:{name:'Secondaire Test',profileId:'999998'},message:'1',url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:'900002',category:'Doton',name:'Exemple secondaire fictif',rank:'Rang D',description:'Effet fictif.'}}]);
 const characters=[{id:'principal-test',name:'Principal Test',aliases:[]},{id:'secondaire-test',name:'Secondaire Test',aliases:[],secondary:true,profileUrl:'https://shinobi-rpg.ovh/profil/999998/Test'}],pages=new Map();
 techniquePages(rows,characters,(_,body)=>'<head></head>'+body,pages);
 assert.ok(pages.has('personnages/principal-test/techniques/index.html'));
 assert.ok(!pages.has('personnages/secondaire-test/techniques/index.html'));
 assert.ok(!pages.get('techniques/index.html').includes('secondaire-test'));
 const detail=pages.get('techniques/affinites-de-base/doton/900002/index.html');
 assert.ok(detail.includes('href="/personnages/secondaire-test/">Secondaire Test</a>'));
 assert.ok(!detail.includes('/personnages/secondaire-test/techniques/'));
});

test('hereditary taxonomy: Miwaku bandages and four additional families',()=>{
 const t={category:'Bandelettes Miwaku',name:'Exemple fictif'};
 assert.equal(classifyTechnique(t).category,'Miwaku');
 assert.equal(classifyTechnique(t).group,'Capacités héréditaires');
 for(const category of ['Kenketsu','Mitsuna','Tama','Shinayaka'])assert.deepEqual(classifyTechnique({category,name:'Exemple fictif'}),{category,group:'Capacités héréditaires',variant:null,clan:null});
 const rows=validateEvidence(['Bandelettes Miwaku','Miwaku','Kenketsu','Mitsuna','Tama','Shinayaka'].map((category,i)=>({kind:'usage-rp',actor:{name:'Test',profileId:'999999'},message:String(i+1),url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:String(900010+i),category,name:'Technique fictive '+i,rank:'Rang C',description:'Effet fictif.'}})));
 const pages=new Map();techniquePages(rows,[{id:'test',name:'Test',aliases:[]}],(_,body)=>'<head></head>'+body,pages);
 const base='techniques/capacites-hereditaires/';
 for(const [i,slug] of ['miwaku','miwaku','kenketsu','mitsuna','tama','shinayaka'].entries())assert.ok(pages.has(base+slug+'/'+(900010+i)+'/index.html'));
 assert.ok(![...pages.keys()].some(p=>p.includes('/bandelettes-miwaku/')));
});

test('individual technical pages share the encyclopedia catalog and preserve personal evidence',()=>{
 const evidence=(id,category,name,kind,actor)=>({kind,actor:{name:actor,profileId:actor==='Test'?'999999':'999998'},message:String(id),url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:String(id),category,name,rank:'Rang C',description:'Effet fictif intégral.'},...(kind==='connaissance'?{reviewed:true,note:'Connaissance fictive attestée.'}:{})});
 const rows=validateEvidence([evidence(900011,'Doton','Exemple utilisé','usage-rp','Test'),evidence(900012,'Mokuton','Exemple connu','connaissance','Test'),evidence(900013,'Katon','Autre utilisateur','usage-rp','Autre')]);
 const pages=new Map();techniquePages(rows,[{id:'test',name:'Test',aliases:[]}],(_,body)=>'<head></head>'+body,pages);
 const personal=pages.get('personnages/test/techniques/index.html');
 const root='personnages/test/techniques/';
 const used=pages.get(root+'capacites-utilisees/affinites-de-base/doton/index.html');
 const known=pages.get(root+'connaissances-attestees/affinites-rares-ou-hereditaires/mokuton/index.html');
 assert.ok(personal.includes('id="capacites-utilisees"')&&personal.includes('id="connaissances-attestees"'));
 assert.ok(!personal.includes('data-tx-catalog')&&!personal.includes('<article class="tx-card"'));
 assert.ok(personal.includes('href="/'+root+'capacites-utilisees/affinites-de-base/"'));
 assert.ok(personal.includes('href="/'+root+'capacites-utilisees/affinites-de-base/doton/"'));
 assert.ok(pages.get(root+'capacites-utilisees/affinites-de-base/index.html').includes('Doton'));
 assert.ok(used.includes('data-tx-search')&&used.includes('data-tx-rank'));
 assert.ok(used.includes('Message 900011')&&known.includes('Message 900012'));
 assert.ok(used.includes('Voir la fiche technique : Exemple utilisé'));
 assert.ok(!known.includes('Voir la fiche technique : Exemple connu')&&!used.includes('Autre utilisateur'));
 assert.ok(![...pages.values()].some(html=>html.includes('href="undefined"')));
});

test('armes nommées : famille indépendante, équipement et techniques génériques restent en Kenjutsu',()=>{
 for(const id of ['708','724','837','901','950','994','1541','1791'])assert.deepEqual(classifyTechnique({id,category:'Kenjutsu',name:'Arme'}),{category:'Armes légendaires / uniques',group:'Armes légendaires et uniques',variant:null,clan:null});
 for(const id of ['551','660','1793','1466'])assert.equal(classifyTechnique({id,category:'Kenjutsu',name:'Équipement'}).group,'Techniques martiales');
 const row=validateEvidence([{kind:'usage-rp',actor:{name:'Test',profileId:'999999'},message:'1',url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:'837',category:'Kenjutsu',name:"Keiken, l'épée de lumière",rank:'Rang A',description:'Effet intact.'}}]);
 const pages=new Map();techniquePages(row,[{id:'test',name:'Test',aliases:[]}],(_,body)=>'<head></head>'+body,pages);
 const url='techniques/armes-legendaires-et-uniques/armes-legendaires-uniques/';
 assert.ok(pages.get(url+'index.html')?.includes('Keiken'));
 assert.ok(pages.get(url+'837/index.html')?.includes('Effet intact.'));
 assert.ok(pages.get('techniques/techniques-martiales/kenjutsu/837/index.html')?.includes('href="/'+url+'837/"'));
 assert.ok(pages.get('personnages/test/techniques/index.html')?.includes('Armes légendaires / uniques'));
});


test('individual Katon variants remain local to the character',()=>{
 const evidence=(id,category,name)=>({kind:'usage-rp',actor:{name:'Test'},message:String(id),url:'https://shinobi-rpg.ovh/999999/p1/exemple.html',technique:{id:String(id),category,name,rank:'Rang C',description:'Effet fictif.'}});
 const pages=new Map();techniquePages(validateEvidence([evidence(900021,'Katon','Flamme classique'),evidence(900022,'Katon-Hito','Flamme Hito'),evidence(900023,'Raiton','[U] Katon Shiro')]),[{id:'test',name:'Test',aliases:[]}],(_,body)=>'<head></head>'+body,pages);
 const base='personnages/test/techniques/capacites-utilisees/affinites-de-base/katon/';
 for(const v of ['classique','hito','shiro'])assert.ok(pages.get(base+'index.html').includes('href="/'+base+v+'/"'));
 assert.ok(pages.get(base+'hito/index.html').includes('Flamme Hito'));
 assert.ok(!pages.get(base+'hito/index.html').includes('Flamme classique'));
 assert.ok(pages.get(base+'shiro/index.html').includes('Katon Shiro'));
});
