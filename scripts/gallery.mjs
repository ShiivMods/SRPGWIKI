import fs from 'node:fs/promises';
import path from 'node:path';
import {esc} from './markdown.mjs';

// Existing flat files belong to Kyoko. Future characters use galery/<character-id>/<era>.<scene>.webp.
export async function loadGallery(root,characters){
 const dir=path.join(root,'assets','banners','galery');
 const list=async d=>{try{return await fs.readdir(d,{withFileTypes:true})}catch(e){if(e.code==='ENOENT')return [];throw e}};
 const entries=await list(dir),groups=[];
 for(const p of characters){
  const files=(p.id==='kitto-kyoko'?entries.filter(e=>e.isFile()).map(e=>({name:e.name,base:'/assets/banners/galery/'})):[]).concat((await list(path.join(dir,p.id))).filter(e=>e.isFile()).map(e=>({name:e.name,base:'/assets/banners/galery/'+p.id+'/'})));
  const seen=new Set(),eras=[];
  for(const f of files){
   const m=/^([1-9]\d*)\.([1-9]\d*)\.webp$/.exec(f.name);if(!m)continue;
   const era=Number(m[1]),scene=Number(m[2]),info=p.n?.eras?.[era-1];
   if(!info)throw Error('Galerie : ère inconnue '+p.id+'/'+f.name);
   const key=era+'.'+scene;if(seen.has(key))throw Error('Galerie : doublon '+p.id+'/'+key);seen.add(key);
   let g=eras.find(x=>x.era===era);if(!g){g={era,info,images:[]};eras.push(g)}
   g.images.push({scene,src:f.base+f.name});
  }
  for(const g of eras)g.images.sort((a,b)=>a.scene-b.scene);
  if(eras.length)groups.push({id:p.id,name:p.name,eras:eras.sort((a,b)=>a.era-b.era)});
 }
 return groups;
}
export function renderGallery(groups){
 const count=groups.reduce((n,p)=>n+p.eras.reduce((s,e)=>s+e.images.length,0),0);
 const parts=groups.map(p=>'<section class="gallery-character" id="galerie-'+esc(p.id)+'"><h2><a href="/personnages/'+esc(p.id)+'/">'+esc(p.name)+'</a></h2>'+p.eras.map(e=>'<section class="gallery-era" id="galerie-'+esc(p.id)+'-'+e.era+'"><div class="gallery-era-heading"><h3>Ère '+esc(e.info.id)+' · '+esc(e.info.label)+'</h3><span>'+esc(e.info.period)+'</span></div><div class="gallery-grid">'+e.images.map(i=>{const label=p.name+' · Ère '+e.info.id+' · Scène '+i.scene;return '<figure><a class="gallery-image" href="'+esc(i.src)+'" data-gallery-title="'+esc(label)+'"><img src="'+esc(i.src)+'" alt="'+esc(label)+'" loading="lazy" decoding="async"></a><figcaption>Scène '+i.scene+'</figcaption></figure>'}).join('')+'</div></section>').join('')+'</section>').join('');
 return '<div class="gallery-page"><p class="kicker">Archives visuelles</p><h1>Galerie</h1><p class="lead">Retrouvez les illustrations du Yuukan dans leurs proportions originales.</p><p class="gallery-count">'+count+' illustration'+(count!==1?'s':'')+'</p>'+(count?'<nav class="gallery-index" aria-label="Sommaire de la galerie">'+groups.map(p=>'<div><a href="#galerie-'+esc(p.id)+'">'+esc(p.name)+'</a><div>'+p.eras.map(e=>'<a href="#galerie-'+esc(p.id)+'-'+e.era+'">Ère '+esc(e.info.id)+'</a>').join('')+'</div></div>').join('')+'</nav>'+parts+'<dialog class="gallery-dialog" aria-labelledby="gallery-title"><div class="gallery-dialog-bar"><span id="gallery-title"></span><button type="button" data-gallery-close aria-label="Fermer">×</button></div><div class="gallery-dialog-stage"><button type="button" data-gallery-prev aria-label="Illustration précédente">‹</button><img alt=""><button type="button" data-gallery-next aria-label="Illustration suivante">›</button></div><div class="gallery-dialog-foot"><span data-gallery-position aria-live="polite"></span><a data-gallery-original target="_blank" rel="noopener">Ouvrir en taille originale</a></div></dialog><script defer src="/assets/gallery.js"></script>':'<p>Aucune illustration disponible pour le moment.</p>')+'</div>';
}
