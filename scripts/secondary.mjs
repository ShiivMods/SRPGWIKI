import fs from 'node:fs/promises';
import path from 'node:path';
import {markdown,esc} from './markdown.mjs';
import {readButton} from './reading.mjs';

export async function loadSecondary(root,primary,miniAvatars){
 const dir=path.join(root,'data','secondary-characters'), seen=new Set(primary.map(p=>p.id)), out=[];
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  if(!entry.isFile()||!entry.name.endsWith('.json'))continue;
  const p=JSON.parse(await fs.readFile(path.join(dir,entry.name),'utf8'));
  if(typeof p.name!=='string'||!p.name.trim()||typeof p.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)||entry.name!==p.id+'.json')throw new Error('Identifiant secondaire invalide : '+entry.name);
  // A promoted character keeps the same URL; the full profile takes precedence.
  if(seen.has(p.id))continue;
  if(p.aliases!==undefined&&(!Array.isArray(p.aliases)||!p.aliases.every(a=>typeof a==='string')))throw new Error(p.id+': alias invalides');
  if(typeof p.summary!=='string'||!p.summary.trim())throw new Error(p.id+': résumé secondaire manquant');
  let avatar=null;
  for(const ext of ['webp','png','jpg','jpeg']){
   if(await fs.access(path.join(root,'assets','avatars',p.id+'.'+ext)).then(()=>true,()=>false)){avatar='/assets/avatars/'+p.id+'.'+ext;break;}
  }
  seen.add(p.id);
  out.push({...p,aliases:p.aliases??[],avatar,miniAvatar:miniAvatars.get(p.id)??null,secondary:true});
 }
 return out;
}
export function renderSecondary(p,allCharacters,identityFields,portrait){
 const picture=p.avatar?portrait(p):p.miniAvatar?'<img class="secondary-mini" src="'+esc(p.miniAvatar)+'" width="100" height="100" alt="Portrait de '+esc(p.name)+'">':'';
 const fields=(p.aliases.length?'<dt>Surnom(s)</dt><dd>'+esc(p.aliases.join(', '))+'</dd>':'')+identityFields(p);
 const summary=markdown(p.summary,allCharacters,p.id).html;
 return '<div class="crumb"><a href="/personnages/">Personnages</a> / '+esc(p.name)+'</div><article class="reading secondary-profile"><h1>'+esc(p.name)+'</h1>'+readButton(p.id)+'<section id="identite" class="secondary-identity"><h2>Fiche personnage</h2><div class="secondary-identity-main">'+picture+(fields?'<dl>'+fields+'</dl>':'<p class="notice">Informations complémentaires non renseignées.</p>')+'</div></section><section id="resume"><h2>Résumé</h2>'+summary+'</section>'+readButton(p.id)+'</article>';
}
