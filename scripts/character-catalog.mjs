// Origin and post-Kakusei allegiance are deliberately independent dimensions.
import {esc} from './markdown.mjs';
export const originGroups=[
 ['Clans de Konoha',['Kitto','Chikara','Uzumaki','Kirishitan']],
 ['Clans de Kumo',['Hattori','Miwaku']],
 ['Clans de Kiri',['Kaguya','Gaikotsu','Sekken']],
 ['Autres Clans',['Kenketsu','Mitsuna','Abura','Shinayaka','Tanuki']],
 ['Espèce',['Kuromoku','Minashigo']],
 ['Disparu',['Akimichi','Kemuri','Tama']],
 ['Origine non renseignée',['Non renseigné']]
];
export const preCamps=['Konoha','Kiri','Kumo','Nukenin','Civil'];
export const camps=['Empire Teikoku','Rebellion','Royaume Hattori','Indépendant','Inconnu'];
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const origins=originGroups.flatMap(([,list])=>list);
export function originClan(p){
 const explicit=normalize(p.originClan||p.clan);
 // Composite clan fields start with the actual origin, not secondary ancestry or assumed identity.
 const first=explicit.match(/^[a-z]+/)?.[0];
 const known=origins.find(c=>normalize(c)===first);
 if(known)return known;
 // Only infer a missing clan from an explicit conventional clan surname, not a nickname.
 if(!explicit){const surname=normalize(p.name).split(/\s+/)[0];return origins.find(c=>normalize(c)===surname)||'Non renseigné';}
 return 'Non renseigné';
}
export function preCamp(p){return preCamps.includes(p.preKakuseiCamp)?p.preKakuseiCamp:'Non renseigné';}
export function postCamp(p){return camps.includes(p.postKakuseiCamp)?p.postKakuseiCamp:'Inconnu';}
export function affiliationDisplay(p){return preCamp(p)+' → '+postCamp(p);}
export function validateAffiliations(p){
 if(!Object.hasOwn(p,'preKakuseiCamp')||!(p.preKakuseiCamp===null||preCamps.includes(p.preKakuseiCamp)))throw new Error(p.name+': appartenance pré-Kakusei invalide ou absente');
 if(!camps.includes(p.postKakuseiCamp))throw new Error(p.name+': appartenance post-Kakusei invalide ou absente');
 if(p.status==='validated'&&p.preKakuseiCamp===null)throw new Error(p.name+': appartenance pré-Kakusei non renseignée, validation impossible');
}
export function catalogNavigation(characters){
 const count=(mode,value)=>characters.filter(p=>(mode==='pre'?preCamp(p):postCamp(p))===value).length;
 const button=(mode,value,label,n)=>'<button type="button" class="catalog-filter" data-catalog-filter="'+esc(value)+'" data-filter-mode="'+mode+'" aria-pressed="'+(value==='all')+'"><span>'+esc(label)+'</span><small>'+n+'</small></button>';
 const all=mode=>button(mode,'all','Tous les personnages',characters.length);
 const missing=characters.filter(p=>p.preKakuseiCamp===null).length;
 return '<section class="catalog-navigation" aria-label="Explorer les personnages"><div class="catalog-modes" role="group" aria-label="Mode de navigation"><button type="button" data-catalog-mode="pre" aria-pressed="true"><strong>Pré-Kakusei</strong><small>Appartenances</small></button><button type="button" data-catalog-mode="post" aria-pressed="false"><strong>Post-Kakusei</strong><small>Appartenances</small></button></div><div data-catalog-panel="pre"><div class="catalog-filters">'+all('pre')+preCamps.map(c=>button('pre',c,c,count('pre',c))).join('')+'</div>'+(missing?'<p class="catalog-help">'+missing+' appartenance(s) non renseignée(s) figurent uniquement dans la liste complète.</p>':'')+'</div><div data-catalog-panel="post" hidden><div class="catalog-filters">'+all('post')+camps.map(c=>button('post',c,c,count('post',c))).join('')+'</div></div></section>';
}
