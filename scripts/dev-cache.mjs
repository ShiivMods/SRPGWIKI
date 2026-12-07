import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Metadata-based fingerprint: no file contents are reread on each browser request.
// ctime also detects normal edits that preserve the modification time.
export async function fingerprint(project){
 const entries=[];
 async function record(file,relative){
  const s=await fs.stat(file);
  entries.push([relative,s.mtimeMs,s.ctimeMs,s.size]);
 }
 async function walk(relative){
  const dir=path.join(project,relative);
  const items=(await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name,'en'));
  const files=items.filter(e=>e.isFile());
  for(let offset=0;offset<files.length;offset+=32){
   await Promise.all(files.slice(offset,offset+32).map(e=>{
    const rel=relative+'/'+e.name;
    return record(path.join(project,rel),rel);
   }));
  }
  for(const e of items.filter(e=>e.isDirectory()))await walk(relative+'/'+e.name);
 }
 for(const folder of ['data','content','assets','scripts'])await walk(folder);
 for(const relative of ['.local-techniques/observations.json','.local-techniques/connaissances.json']){
  try{await record(path.join(project,relative),relative);}catch(e){if(e.code!=='ENOENT')throw e;}
 }
 entries.sort((a,b)=>a[0].localeCompare(b[0],'en'));
 return createHash('sha256').update(JSON.stringify(entries)).digest('hex');
}
const exists=async file=>fs.access(file).then(()=>true,()=>false);
export function cacheStorage(dist){
 // A manual build or a clean of dist automatically removes this marker.
 const file=path.join(dist,'.dev-cache.json');
 return {
  async read(){
   try{
    const data=JSON.parse(await fs.readFile(file,'utf8'));
    return data.version===1&&typeof data.fingerprint==='string'?data.fingerprint:null;
   }catch{return null;}
  },
  async ready(){return (await Promise.all(['index.html','personnages/index.html','404.html','assets/site.js'].map(x=>exists(path.join(dist,x))))).every(Boolean);},
  async invalidate(){await fs.rm(file,{force:true});},
  async write(value){
   const temporary=file+'.tmp';
   await fs.writeFile(temporary,JSON.stringify({version:1,fingerprint:value})+'\n');
   await fs.rename(temporary,file);
  }
 };
}
// Concurrent requests share a single check/build. Scan at most once per interval
// when nothing changes; never reuse an invalid or partially generated cache.
export function createDevCache({fingerprint,storage,build,interval=1000,now=()=>Date.now()}){
 let built=null,initial=true,inFlight=null,lastCheck=-Infinity;
 async function check(force){
  if(initial){built=await storage.read();initial=false;}
  if(!force&&built!==null&&now()-lastCheck<interval&&await storage.ready())return 'cached';
  for(let attempt=0;attempt<3;attempt++){
   const before=await fingerprint();
   if(before===built&&await storage.ready()){lastCheck=now();return 'cached';}
   built=null;
   await storage.invalidate();
   await build();
   // If files were edited during generation, do not certify the stale output.
   if(await fingerprint()!==before)continue;
   if(!await storage.ready())throw Error('Génération incomplète : fichiers de sortie manquants.');
   await storage.write(before);
   built=before;lastCheck=now();return 'built';
  }
  throw Error('Les sources ont changé pendant trois générations successives.');
 }
 function refresh({force=false}={}){
  if(inFlight)return inFlight;
  const job=check(force);
  inFlight=job.finally(()=>{inFlight=null;});
  return inFlight;
 }
 return {refresh};
}
