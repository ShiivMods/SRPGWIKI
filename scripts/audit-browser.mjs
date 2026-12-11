import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(root,'dist'),output=path.join(root,'audit-output');
await fs.mkdir(output,{recursive:true});
const chrome=process.env.CHROME_BIN||['google-chrome','chromium','chromium-browser'].find(x=>spawnSync(x,['--version'],{stdio:'ignore'}).status===0);
if(!chrome)throw Error('Navigateur Chromium indisponible : contrôle NON VÉRIFIÉ');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');let file=path.resolve(dist,'.'+decodeURIComponent(u.pathname));if(file!==dist&&!file.startsWith(dist+path.sep))throw Error('path');if(u.pathname.endsWith('/'))file=path.join(file,'index.html');const buf=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(buf);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'srpg-browser-'));
const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
 let port;for(let i=0;i<100&&!port;i++){try{port=(await fs.readFile(path.join(temp,'DevToolsActivePort'),'utf8')).split('\n')[0]}catch{await sleep(100)}}
 if(!port)throw Error('Chrome ne démarre pas');
 const endpoint='http://127.0.0.1:'+port,targets=await (await fetch(endpoint+'/json/list')).json(),target=targets.find(x=>x.type==='page');
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 let seq=0;const pending=new Map(),events=new Map();
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method&&events.has(m.method)){const fn=events.get(m.method);events.delete(m.method);fn(m.params);}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timeout=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},15000);pending.set(id,{resolve:r=>{clearTimeout(timeout);resolve(r)},reject:e=>{clearTimeout(timeout);reject(e)}});ws.send(JSON.stringify({id,method,params}));});
 const event=method=>new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{events.delete(method);reject(Error('CDP event timeout '+method));},15000);events.set(method,p=>{clearTimeout(timeout);resolve(p)});});
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.__auditErrors=[];addEventListener('error',e=>{if(e.message)window.__auditErrors.push(e.message)});addEventListener('unhandledrejection',e=>window.__auditErrors.push(String(e.reason)));"});
 const dirs=(await fs.readdir(path.join(dist,'personnages'),{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name);
 const paths=['/','/galerie/','/personnages/',...dirs.map(x=>'/personnages/'+x+'/')];
 const rows=[],assets=[],problems=[];
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const nav=async url=>{const load=event('Page.loadEventFired');await send('Page.navigate',{url:base+url});await load;};
 const check=String.raw`(async()=>{const images=[...document.images].filter(im=>!(im.closest('.gallery-dialog:not([open])')&&!im.hasAttribute('src')));for(const im of images)im.loading='eager';const imgs=await Promise.all(images.map(async im=>{try{await im.decode();return {src:new URL(im.src).pathname,w:im.naturalWidth,h:im.naturalHeight,ok:im.naturalWidth>0}}catch{return {src:new URL(im.src).pathname,ok:false}}}));const empty=[...document.querySelectorAll('[data-viz]')].filter(e=>!e.children.length&&!e.textContent.trim()).map(e=>e.dataset.viz);const overflow=document.documentElement.scrollWidth>innerWidth+2;const outside=[...document.querySelectorAll('svg.diagram-svg text')].flatMap(e=>{try{const b=e.getBBox(),v=e.ownerSVGElement.viewBox.baseVal;return b.x<v.x-1||b.y<v.y-1||b.x+b.width>v.x+v.width+1||b.y+b.height>v.y+v.height+1?[e.textContent]:[]}catch{return []}});return {imgs,empty,overflow,scrollWidth:document.documentElement.scrollWidth,errors:window.__auditErrors||[],outside,charts:document.querySelectorAll('.chart').length,newsFirst:!!document.querySelector('.home-news')&&document.querySelector('.home-news').getBoundingClientRect().top<=document.querySelector('.home-layout>.intro').getBoundingClientRect().top};})()`;
 for(const [width,height] of [[1440,1000],[390,844]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  for(const url of paths){
   await nav(url);let r;try{r=await evaluate(check);}catch(e){throw Error('Audit navigateur '+url+' ('+width+' px): '+e.message,{cause:e});}rows.push({url,width,...r});
   if(url==='/galerie/'){
    const gallery=await evaluate(`(async()=>{const links=[...document.querySelectorAll('.gallery-image')],d=document.querySelector('.gallery-dialog');if(!d||links.length<20)return false;const picture=d.querySelector('img'),pos=d.querySelector('[data-gallery-position]');links[0].click();await picture.decode();const first=d.open&&picture.src===links[0].href&&pos.textContent==='1 / '+links.length;d.querySelector('[data-gallery-next]').click();await picture.decode();const second=picture.src===links[1].href;d.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));const back=picture.src===links[0].href;d.querySelector('[data-gallery-close]').click();return first&&second&&back&&!d.open&&document.documentElement.scrollWidth<=innerWidth+2;})()`);
    if(!gallery)problems.push({url,width,gallery:'Visionneuse non conforme'});
    const filtersOk=await evaluate(`(()=>{const grid=document.querySelector('.gallery-grid'),sort=document.querySelector('#gallery-sort'),filters=[...document.querySelectorAll('[data-gallery-filter]')],visible=()=>[...grid.querySelectorAll('.gallery-card:not([hidden])')],change=e=>e.dispatchEvent(new Event('change',{bubbles:true}));const names=c=>JSON.parse(c.dataset.galleryCharacters);const kyoko=filters.find(f=>f.value==='Kitto Kyoko'),masashi=filters.find(f=>f.value==='Hattori Masashi');if(!kyoko||!masashi)return false;kyoko.checked=true;masashi.checked=true;change(masashi);const filtered=visible();const intersection=filtered.length===3&&filtered.every(c=>names(c).includes('Kitto Kyoko')&&names(c).includes('Hattori Masashi'));document.querySelector('[data-gallery-reset]').click();const all=visible();sort.value='old';change(sort);const oldest=visible()[0];const oldOk=oldest.dataset.galleryEra==='2'&&oldest.dataset.galleryScene==='1';const key='srpg-gallery-ratings:v1',saved=localStorage.getItem(key);oldest.querySelector('[data-gallery-rate="5"]').click();sort.value='rated';change(sort);const rated=visible()[0]===oldest&&oldest.querySelector('[data-gallery-rate="5"]').getAttribute('aria-pressed')==='true'&&JSON.parse(localStorage.getItem(key))[oldest.querySelector('.gallery-image').getAttribute('href')]===5;oldest.querySelector('[data-gallery-rate="0"]').click();if(saved===null)localStorage.removeItem(key);else localStorage.setItem(key,saved);sort.value='recent';change(sort);return intersection&&all.length>=20&&oldOk&&rated&&visible()[0].dataset.galleryEra==='8';})()`);
    if(!filtersOk)problems.push({url,width,gallery:'Filtres ou notation non conformes'});
   }
   if(url==='/personnages/kitto-kyoko/'){
    const eraView=await evaluate(`(()=>{const b=document.querySelector('[data-era-toggle="kitto-kyoko"]'),t=b&&document.getElementById(b.getAttribute('aria-controls'));if(!t||b.hidden)return false;const images=[...t.querySelectorAll('.era-image')],desc=[...t.querySelectorAll('.era-description')],reading=[...document.querySelectorAll('.era-reading-image')];const original=b.getAttribute('aria-pressed')==='true';if(original)b.click();const textOk=images.length===8&&desc.length===8&&images.every(i=>i.hidden)&&desc.every(i=>!i.hidden);b.click();const visualOk=b.getAttribute('aria-pressed')==='true'&&images.every(i=>!i.hidden&&i.getBoundingClientRect().width>0)&&desc.every(i=>i.hidden)&&reading.length===8&&reading.every(i=>!i.hidden&&i.getBoundingClientRect().width>0)&&document.documentElement.scrollWidth<=innerWidth+2;b.click();const restored=b.getAttribute('aria-pressed')==='false'&&images.every(i=>i.hidden)&&desc.every(i=>!i.hidden);if(original)b.click();return textOk&&visualOk&&restored;})()`);
    if(!eraView)problems.push({url,width,eraView:'Bascule des ères non conforme'});
   }
   const broken=r.imgs.filter(x=>!x.ok);if(broken.length||r.errors.length||r.empty.length||r.overflow||r.outside.length||(url==='/'&&width===390&&!r.newsFirst))problems.push({url,width,broken:broken.map(x=>x.src),errors:r.errors,empty:r.empty,overflow:r.overflow,scrollWidth:r.scrollWidth,outside:r.outside,newsFirst:r.newsFirst});
   if(['/','/galerie/','/personnages/kitto-eiko/','/personnages/kitto-hegi/','/personnages/miwaku-kagero/','/personnages/hattori-takai/','/personnages/la-pretresse/'].includes(url)){const shot=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(output,(url==='/'?'accueil':url.split('/').filter(Boolean).at(-1))+'-'+width+'.png'),Buffer.from(shot.data,'base64'));}
  }
 }
 await nav('/');
 for(const folder of ['avatars','mini-avatars','banners','banners/era']){
  const files=(await fs.readdir(path.join(dist,'assets',folder))).filter(x=>/\.(webp|png|jpe?g)$/i.test(x));
  const result=await evaluate('(async()=>Promise.all('+JSON.stringify(files.map(x=>'/assets/'+folder+'/'+x))+'.map(async src=>{const i=new Image();i.src=src;try{await i.decode();return {src,w:i.naturalWidth,h:i.naturalHeight,ok:true}}catch{return {src,ok:false}}})))()');
  assets.push(...result.map(x=>({...x,expected:folder==='avatars'?'150×350':folder==='mini-avatars'?'100×100':'3:1',formatOk:x.ok&&(folder==='avatars'?x.w===150&&x.h===350:folder==='mini-avatars'?x.w===100&&x.h===100:Math.abs(x.w/x.h-3)<.03)})));
 }
 const badAssets=assets.filter(x=>!x.ok||!x.formatOk);await fs.writeFile(path.join(output,'browser.json'),JSON.stringify({pages:rows.length,assets,problems,rows},null,2)+'\n');
 console.log('AUDIT-BROWSER '+JSON.stringify({pages:rows.length,images:assets.length,decodeFailures:assets.filter(x=>!x.ok).length,formatAnomalies:badAssets.length,problemPages:problems.length}));
 for(const a of badAssets)console.log('AUDIT-ASSET '+JSON.stringify(a));for(const p of problems)console.log('AUDIT-PAGE '+JSON.stringify(p));
 // All actual decoding and script errors fail validation; dimensions and layout anomalies are reported for editorial review.
 if(assets.some(x=>!x.ok)||problems.length)process.exitCode=1;
}finally{ws?.close();proc.kill();server.close();await fs.rm(temp,{recursive:true,force:true}).catch(()=>{});}
