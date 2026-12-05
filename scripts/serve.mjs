import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const project=fileURLToPath(new URL('../',import.meta.url));
const local=process.argv.includes('--techniques');
if(local){if(process.env.VERCEL||process.env.CI)throw Error('Serveur local uniquement');process.env.SRPG_TECHNIQUES_LOCAL='1';}
else delete process.env.SRPG_TECHNIQUES_LOCAL;
const root=path.resolve(project,local?'dist-techniques-local':'dist');
const run=promisify(execFile);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
async function fingerprint(){
 const entries=[];
 async function walk(dir){
   for(const e of (await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
     const f=path.join(dir,e.name);
     if(e.isDirectory())await walk(f);
     else if(e.isFile()){const s=await fs.stat(f);entries.push([f,s.mtimeMs,s.size]);}
   }
 }
 for(const folder of ['data','content','assets','scripts'])await walk(path.join(project,folder));
 if(local){for(const name of ['observations.json','connaissances.json']){const f=path.join(project,'.local-techniques',name),st=await fs.stat(f).catch(()=>null);if(st)entries.push([f,st.mtimeMs,st.size]);}}
 return JSON.stringify(entries);
}
let built=null, queue=Promise.resolve();
function refresh(){
 const job=queue.then(async()=>{
   const before=await fingerprint();
   if(before===built && await fs.access(path.join(root,'index.html')).then(()=>true,()=>false))return;
   const {stdout,stderr}=await run(process.execPath,[path.join(project,'scripts','build.mjs')],{cwd:project});
   if(stdout.trim())console.log(stdout.trim());if(stderr.trim())console.error(stderr.trim());
   built=before;
 });
 queue=job.catch(()=>{});
 return job;
}
await refresh();
const server=http.createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 try{await refresh();}catch(e){
   console.error('Échec de la génération du Wiki :',e.stderr||e.message);
   res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
   res.end(req.method==='HEAD'?undefined:'Le Wiki n’a pas pu être régénéré. Consulter les erreurs dans le terminal.');
   return;
 }
 try{
   const u=new URL(req.url,'http://localhost'),requested=decodeURIComponent(u.pathname);
   let file=path.resolve(root,'.'+requested);
   if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
   if((await fs.stat(file).catch(()=>null))?.isDirectory()){
     if(!u.pathname.endsWith('/')){res.writeHead(308,{Location:u.pathname+'/'+u.search});res.end();return;}
     file=path.join(file,'index.html');
   }
   const data=await fs.readFile(file);
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
   res.end(req.method==='HEAD'?undefined:data);
 }catch{
   res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
   res.end(req.method==='HEAD'?undefined:await fs.readFile(path.join(root,'404.html')).catch(()=>Buffer.from('Page introuvable')));
 }
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Le port 3000 est déjà utilisé. Arrêter l’ancien serveur Wiki (Ctrl+C), puis relancer npm run dev.':e.message);process.exitCode=1;});
server.listen(3000,'127.0.0.1',()=>console.log('Wiki SRPG : http://localhost:3000 (régénération automatique lors des requêtes)'));
