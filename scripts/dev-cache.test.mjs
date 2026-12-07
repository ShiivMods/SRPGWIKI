import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fingerprint,cacheStorage,createDevCache} from './dev-cache.mjs';
test('persistent cache, request coalescing, edits and deleted output',async t=>{
 const project=await fs.mkdtemp(path.join(os.tmpdir(),'srpg-dev-cache-'));
 t.after(()=>fs.rm(project,{recursive:true,force:true}));
 const dist=path.join(project,'dist'),src=path.join(project,'data','test.json');
 for(const folder of ['data','content','assets','scripts'])await fs.mkdir(path.join(project,folder));
 await fs.writeFile(src,'{}');
 const storage=cacheStorage(dist);let builds=0,scans=0,clock=0;
 const build=async()=>{
  builds++;await fs.rm(dist,{recursive:true,force:true});
  for(const file of ['index.html','personnages/index.html','404.html','assets/site.js']){
   const target=path.join(dist,file);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,'test');
  }
 };
 const newCache=()=>createDevCache({fingerprint:()=>{scans++;return fingerprint(project)},storage,build,now:()=>clock,interval:1000});
 let cache=newCache();
 assert.equal(await cache.refresh({force:true}),'built');assert.equal(builds,1);
 cache=newCache();assert.equal(await cache.refresh({force:true}),'cached');assert.equal(builds,1);
 const first=scans;
 await Promise.all(Array.from({length:20},()=>cache.refresh()));assert.equal(scans,first);
 await fs.writeFile(src,'{"changed":true}');clock+=1001;
 await Promise.all(Array.from({length:20},()=>cache.refresh()));assert.equal(builds,2);
 await fs.mkdir(path.join(project,'.local-techniques'));await fs.writeFile(path.join(project,'.local-techniques','observations.json'),'{}');
 clock+=1001;assert.equal(await cache.refresh(),'built');assert.equal(builds,3);
 await fs.rm(path.join(dist,'personnages/index.html'));assert.equal(await cache.refresh(),'built');assert.equal(builds,4);
 await fs.writeFile(path.join(dist,'.dev-cache.json'),'invalid json');cache=newCache();
 assert.equal(await cache.refresh({force:true}),'built');assert.equal(builds,5);
});
test('failed or concurrently modified builds are never certified',async()=>{
 let value='a',marker=null,ready=false,builds=0,fail=true;
 const storage={read:async()=>marker,ready:async()=>ready,invalidate:async()=>{marker=null},write:async v=>{marker=v}};
 const cache=createDevCache({fingerprint:async()=>value,storage,interval:0,build:async()=>{
  builds++;if(fail)throw Error('failed');
  ready=true;if(builds===2)value='b';
 }});
 await assert.rejects(cache.refresh(),/failed/);assert.equal(marker,null);
 fail=false;assert.equal(await cache.refresh(),'built');assert.equal(builds,3);assert.equal(marker,'b');
});
