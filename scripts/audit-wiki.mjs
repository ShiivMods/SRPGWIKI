import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {scoreTotal} from './model.mjs';
import {validateAffiliations} from './character-catalog.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const exists=async f=>fs.access(f).then(()=>true,()=>false);
const dir=path.join(root,'data','characters'),method=await read(path.join(root,'data','methodology.json'));
const ids=(await fs.readdir(dir,{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name).sort();
const profiles=await Promise.all(ids.map(id=>read(path.join(dir,id,'profile.json'))));
const secondary=await Promise.all((await fs.readdir(path.join(root,'data','secondary-characters'))).filter(x=>x.endsWith('.json')).map(x=>read(path.join(root,'data','secondary-characters',x))));
const known=new Map([...secondary,...profiles].map(p=>[p.id,p]));
const issues=[],rows=[],assets=[],hashes=new Map();
const add=(id,type,details)=>issues.push({id,type,details});
const expected=['Résumé','Biographie','Personnalité','Idéologie et philosophie','Relations','Capacités et compétences','Appartenances et fonctions','Symbolisme et construction narrative','Place dans le lore','Intrigues en cours','Conclusion','Évaluation narrative'];
const marks=['eras','psychology','radar','ideology-values','ideology-methods','network','relation-importance','scores'];
const normalize=s=>String(s??'').normalize('NFC').toLocaleLowerCase('fr').replace(/\s+/g,' ').trim();
const set=x=>new Set(x.map(String));
const dif=(a,b)=>[...a].filter(x=>!b.has(x));
const folders=['avatars','mini-avatars','banners'],byFolder={};
for(const folder of folders){
 const names=(await fs.readdir(path.join(root,'assets',folder))).filter(x=>/\.(webp|png|jpe?g)$/i.test(x));byFolder[folder]=new Set(names.map(x=>x.replace(/\.[^.]+$/,'')));
 for(const name of names){const file=folder+'/'+name,buf=await fs.readFile(path.join(root,'assets',file));assets.push(file);
  const {createHash}=await import('node:crypto'),hash=createHash('sha256').update(buf).digest('hex');if(!hashes.has(hash))hashes.set(hash,[]);hashes.get(hash).push(file);
  if(name.endsWith('.webp')&&(buf.length<20||buf.toString('ascii',0,4)!=='RIFF'||buf.toString('ascii',8,12)!=='WEBP'||buf.readUInt32LE(4)+8!==buf.length))add(file,'image-entete-invalide',buf.length);
 }
}
for(const files of hashes.values())if(files.length>1)add('assets','images-identiques',files);
for(const p of known.values())try{validateAffiliations(p)}catch(e){add(p.id,'affiliation',e.message)}
for(const p of profiles){
 const id=p.id,folder=path.join(dir,id),sourceFile=path.join(root,'content','characters',id+'.md');
 const [n,i,r,refs]=await Promise.all(['narrative','ideology','relations','references'].map(k=>read(path.join(folder,k+'.json'))));
 const source=await exists(sourceFile)?await fs.readFile(sourceFile,'utf8'):null;
 if(!source){rows.push({id,status:p.status,analysis:false});continue;}
 const headings=[...source.matchAll(/^## (.+)$/gm)].map(x=>x[1].trim());
 const bio=source.split(/^## Biographie\s*$/m)[1]?.split(/^## /m)[0]??'',eras=bio.split(/^### /m).slice(1);
 const markerList=[...source.matchAll(/\[\[viz:([a-z-]+)\]\]/g)].map(x=>x[1]);
 const rid=set(refs.filter(x=>x.id!=null).map(x=>x.id)),bodyIds=set([...source.matchAll(/#rp-(\d+)/g)].map(x=>x[1])),bioIds=set([...bio.matchAll(/#rp-(\d+)/g)].map(x=>x[1]));
 if(headings.length!==12||headings.some((h,j)=>normalize(h)!==normalize(expected[j])))add(id,'sections-principales',headings);
 if(p.rpsStudied!==refs.length||rid.size!==refs.length)add(id,'references-comptage',{profile:p.rpsStudied,refs:refs.length,unique:rid.size});
 if(dif(rid,bodyIds).length||dif(bodyIds,rid).length)add(id,'references-ancrage',{missing:dif(rid,bodyIds),invalid:dif(bodyIds,rid)});
 if(dif(rid,bioIds).length)add(id,'rp-hors-biographie',dif(rid,bioIds));
 const covFile=path.join(folder,'coverage.json');
 if(await exists(covFile)){const cov=await read(covFile);if(Array.isArray(cov.audit)){const covIds=set(cov.audit.filter(x=>x.id!=null).map(x=>x.id));if(dif(rid,covIds).length||dif(covIds,rid).length)add(id,'coverage-identifiants',{missing:dif(rid,covIds),extra:dif(covIds,rid)});}if(cov.exportErrors||cov.indexAnchorsMissing?.length)add(id,'corpus-limites',{errors:cov.exportErrors,missing:cov.indexAnchorsMissing});}else add(id,'coverage-absente',true);
 if(scoreTotal(n.scores,method.criteria)===null)add(id,'notes-incompletes',Object.keys(n.scores??{}));
 const evaluation=source.split(/^## Évaluation narrative\s*$/m)[1]??'';
 const absent=method.criteria.filter(k=>!normalize(evaluation).includes(normalize(k)));if(absent.length)add(id,'justifications-a-verifier',absent);
 const eraCounts=n.eras?.map(e=>e.rps)??[];if(eraCounts.length&&eraCounts.every(Number.isInteger)&&eraCounts.reduce((a,b)=>a+b,0)!==refs.length)add(id,'repartition-eres',{counts:eraCounts,refs:refs.length});
 if(!eraCounts.every(Number.isInteger))add(id,'repartition-non-renseignee',n.eras?.filter(e=>!Number.isInteger(e.rps)).map(e=>e.id));
 const noSub=eras.filter(e=>!/^#### /m.test(e)).map(e=>e.split('\n')[0]);if(noSub.length)add(id,'eres-sans-sous-chapitre-a-examiner',noSub);
 if(marks.some(k=>!markerList.includes(k)))add(id,'composants-absents-a-examiner',marks.filter(k=>!markerList.includes(k)));
 const repeated=markerList.filter((v,j)=>markerList.indexOf(v)!==j);if(repeated.length)add(id,'composants-dupliques',repeated);
 const linkIds=set(r.links.map(x=>x.target));if(linkIds.size!==r.links.length)add(id,'relations-dupliquees',r.links.map(x=>x.target).filter((x,j,a)=>a.indexOf(x)!==j));
 const groups=(r.groups??[]).flatMap(g=>g.targets??[]),nodes=(r.network??[]).map(x=>x.target);
 const orphans=dif(set([...groups,...nodes]),linkIds);if(orphans.length)add(id,'relations-cibles-orphelines',orphans);
 const uncategorized=dif(linkIds,set(groups));if(uncategorized.length)add(id,'relations-non-groupees',uncategorized);
 const notKnown=r.links.filter(x=>!known.has(x.target)&&!byFolder['mini-avatars'].has(x.target)).map(x=>({target:x.target,name:x.name}));if(notKnown.length)add(id,'relations-sans-fiche-ni-miniature-a-examiner',notKnown);
 const noMini=r.links.filter(x=>!byFolder['mini-avatars'].has(x.target)).map(x=>x.target);if(noMini.length)add(id,'relations-sans-miniature',noMini);
 if(!byFolder.avatars.has(id))add(id,'portrait-manquant',true);
 if(!byFolder['mini-avatars'].has(id))add(id,'miniature-manquante',true);
 const internal=source.split('\n').flatMap((line,j)=>/\b(?:JSON|rawHtml|index transmis|HTML source|âge FB|pagination|lecture exhaustive|interventions propres|dans cet export|lors de la relecture)\b/i.test(line)?[j+1]:[]);if(internal.length)add(id,'notes-internes-a-examiner',internal);
 rows.push({id,status:p.status,analysis:true,refs:refs.length,anchors:bodyIds.size,eras:eras.length,erasWithSub:eras.length-noSub.length,score:scoreTotal(n.scores,method.criteria),relations:r.links.length,portrait:byFolder.avatars.has(id),mini:byFolder['mini-avatars'].has(id),banner:byFolder.banners.has(id)});
}
const dist=path.join(root,'dist'),walk=async f=>(await Promise.all((await fs.readdir(f,{withFileTypes:true})).map(x=>x.isDirectory()?walk(path.join(f,x.name)):[path.join(f,x.name)]))).flat();
const pages=(await walk(dist)).filter(f=>f.endsWith('.html'));const htmls=new Map(await Promise.all(pages.map(async f=>[f,await fs.readFile(f,'utf8')])));
for(const [file,html] of htmls){
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);const duplicates=ids.filter((x,j)=>ids.indexOf(x)!==j);if(duplicates.length)add(path.relative(dist,file),'html-id-duplique',[...new Set(duplicates)]);
 for(const m of html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"]*|#[^"]+)"/g)){
  const [target,fragment]=m[1].split('#');const clean=target.split('?')[0];let resolved=clean?path.join(dist,clean):file;if(clean.endsWith('/'))resolved=path.join(resolved,'index.html');
  if(!await exists(resolved)){add(path.relative(dist,file),'lien-local-casse',m[1]);continue;}
  if(fragment&&htmls.has(resolved)&&!new RegExp('\\bid="'+fragment.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')+'"').test(htmls.get(resolved)))add(path.relative(dist,file),'ancre-html-cassee',m[1]);
 }
}
const counts=Object.fromEntries([...new Set(issues.map(x=>x.type))].sort().map(k=>[k,issues.filter(x=>x.type===k).length]));
const report={profiles:profiles.length,secondary:secondary.length,analyses:rows.filter(x=>x.analysis).length,assets:assets.length,pages:pages.length,counts,rows,issues};
await fs.mkdir(path.join(root,'audit-output'),{recursive:true});await fs.writeFile(path.join(root,'audit-output','structure.json'),JSON.stringify(report,null,2)+'\n');
console.log('AUDIT-STRUCTURE '+JSON.stringify({profiles:report.profiles,secondary:report.secondary,analyses:report.analyses,assets:report.assets,pages:report.pages,counts}));
for(const x of issues.filter(x=>!['relations-sans-miniature','relations-sans-fiche-ni-miniature-a-examiner'].includes(x.type)))console.log('AUDIT-ISSUE '+JSON.stringify(x));

// Confirmed structural failures block integration; interpretative flags stay visible for human review.
const blocking=new Set(['affiliation','sections-principales','references-comptage','references-ancrage','rp-hors-biographie','coverage-identifiants','notes-incompletes','repartition-eres','composants-dupliques','relations-dupliquees','relations-cibles-orphelines','image-entete-invalide','html-id-duplique','lien-local-casse','ancre-html-cassee']);
const errors=issues.filter(x=>blocking.has(x.type));if(errors.length){console.error('AUDIT-BLOCKING '+JSON.stringify(errors));process.exitCode=1;}
