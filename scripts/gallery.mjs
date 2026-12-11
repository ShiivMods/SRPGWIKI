import fs from 'node:fs/promises';
import path from 'node:path';
import {esc} from './markdown.mjs';

export const newestFirst=(a,b)=>b.addedAt.localeCompare(a.addedAt)||b.era-a.era||b.scene-a.scene||a.src.localeCompare(b.src);
export async function loadGallery(root,characters,allCharacters=characters){
 const dir=path.join(root,'assets','banners','galery');
 const list=async d=>{try{return await fs.readdir(d,{withFileTypes:true})}catch(e){if(e.code==='ENOENT')return [];throw e}};
 const metadata=JSON.parse(await fs.readFile(path.join(root,'data','gallery.json'),'utf8'));
 const entries=await list(dir),images=[],seen=new Set();
 const byName=new Map(allCharacters.map(p=>[p.name,p.id]));
 for(const p of characters){
  const files=(p.id==='kitto-kyoko'?entries.filter(e=>e.isFile()).map(e=>e.name):[]).concat((await list(path.join(dir,p.id))).filter(e=>e.isFile()).map(e=>p.id+'/'+e.name));
  for(const key of files){
   const m=/^([1-9]\d*)\.([1-9]\d*)\.webp$/.exec(key.split('/').at(-1));if(!m)continue;
   const era=Number(m[1]),scene=Number(m[2]),info=p.n?.eras?.[era-1],meta=metadata[key];
   if(!info)throw Error('Galerie : ère inconnue '+key);
   if(seen.has(p.id+'/'+era+'.'+scene))throw Error('Galerie : doublon '+key);seen.add(p.id+'/'+era+'.'+scene);
   if(!meta||!Array.isArray(meta.characters)||!meta.characters.length||!meta.characters.every(x=>typeof x==='string'&&x.trim())||!meta.characters.includes(p.name)||!/^\d{4}-\d{2}-\d{2}$/.test(meta.addedAt)||!Number.isFinite(Date.parse(meta.addedAt))||new Date(meta.addedAt).toISOString().slice(0,10)!==meta.addedAt)throw Error('Galerie : métadonnées manquantes ou invalides '+key);
   images.push({src:'/assets/banners/galery/'+key,era,scene,info,owner:p.name,addedAt:meta.addedAt,characters:[...new Set(meta.characters)].map(name=>({name,id:byName.get(name)||null}))});
  }
 }
 return images.sort(newestFirst);
}
export function renderGallery(images){
 const names=[...new Set(images.flatMap(i=>i.characters.map(c=>c.name)))].sort((a,b)=>a.localeCompare(b,'fr'));
 const cards=images.map(i=>{
  const label=i.owner+' · Ère '+i.info.id+' · Scène '+i.scene;
  const tags=i.characters.map(c=>c.id?'<a href="/personnages/'+esc(c.id)+'/">'+esc(c.name)+'</a>':'<span>'+esc(c.name)+'</span>').join(', ');
  return '<figure class="gallery-card" data-gallery-characters="'+esc(JSON.stringify(i.characters.map(c=>c.name)))+'" data-gallery-date="'+esc(i.addedAt)+'" data-gallery-era="'+i.era+'" data-gallery-scene="'+i.scene+'"><a class="gallery-image" href="'+esc(i.src)+'" data-gallery-title="'+esc(label)+'"><img src="'+esc(i.src)+'" alt="'+esc(label)+'" loading="lazy" decoding="async"></a><figcaption><div class="gallery-card-title">'+esc(label)+'</div><div class="gallery-tags">'+tags+'</div><div class="gallery-rating" role="group" aria-label="Note personnelle sur 5">'+[1,2,3,4,5].map(n=>'<button type="button" data-gallery-rate="'+n+'" aria-label="Noter '+n+' sur 5" aria-pressed="false">☆</button>').join('')+'<button type="button" data-gallery-rate="0" aria-label="Effacer ma note" title="Effacer ma note" hidden>×</button></div></figcaption></figure>';
 }).join('');
 const filters='<div class="gallery-tools"><div><label for="gallery-sort">Trier les illustrations</label><select id="gallery-sort"><option value="recent">Plus récentes en premier</option><option value="old">Plus anciennes en premier</option><option value="rated">Mieux notées d’abord</option></select></div><details class="gallery-filter"><summary>Personnages <span id="gallery-selected"></span></summary><label for="gallery-search">Rechercher dans la liste</label><input id="gallery-search" type="search" placeholder="Nom du personnage" autocomplete="off"><div class="gallery-options">'+names.map(n=>'<label class="gallery-option"><input type="checkbox" value="'+esc(n)+'" data-gallery-filter> '+esc(n)+'</label>').join('')+'</div><button type="button" data-gallery-reset>Tout afficher</button></details></div><p class="gallery-help">Les images doivent contenir tous les personnages sélectionnés. Les notes sont personnelles et enregistrées sur ce navigateur.</p>';
 return '<div class="gallery-page"><p class="kicker">Archives visuelles</p><h1>Galerie</h1><p class="lead">Retrouvez les illustrations du Yuukan dans leurs proportions originales.</p>'+filters+'<p class="gallery-count" aria-live="polite">'+images.length+' illustration'+(images.length!==1?'s':'')+'</p><div class="gallery-grid">'+cards+'</div><p class="gallery-empty" hidden>Aucune illustration ne correspond à cette sélection.</p>'+(images.length?'<dialog class="gallery-dialog" aria-labelledby="gallery-title"><div class="gallery-dialog-bar"><span id="gallery-title"></span><button type="button" data-gallery-close aria-label="Fermer">×</button></div><div class="gallery-dialog-stage"><button type="button" data-gallery-prev aria-label="Illustration précédente">‹</button><img alt=""><button type="button" data-gallery-next aria-label="Illustration suivante">›</button></div><div class="gallery-dialog-foot"><span data-gallery-position aria-live="polite"></span><a data-gallery-original target="_blank" rel="noopener">Ouvrir en taille originale</a></div></dialog>':'')+'<script defer src="/assets/gallery.js"></script></div>';
}
