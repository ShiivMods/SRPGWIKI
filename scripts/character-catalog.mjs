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
export const camps=['Empire','Kumo','Rébellion','Indépendants','Civil','Inconnu'];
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
const postOverrides={
 'sekken-kano':'Civil', // cultivator and founder of a civilian settlement
 'red-monkey':'Indépendants' // documented independent/civil trajectory; primary non-aligned camp
};
export function postCamp(p){
 if(camps.includes(p.postKakuseiCamp))return p.postKakuseiCamp;
 if(postOverrides[p.id])return postOverrides[p.id];
 const last=String(p.affiliation??'').split(/\s*(?:·|→|>|\s-\s)\s*/).map(normalize).filter(Boolean).at(-1)||'';
 // The Hattori empire is not proof of membership of the post-Kakusei Empire.
 if(last==='teikoku'||last==='empire teikoku'||last==='empire de teikoku')return 'Empire';
 // A direct Kumo → Empire without an explicit modern allegiance can refer to the former Hattori Empire.
 if(last==='empire')return /^kumo\s*(?:·|→|>|\s-\s)\s*empire$/i.test(String(p.affiliation??'').trim())?'Inconnu':'Empire';
 // A bare historic Kumo affiliation is ambiguous; use an explicit camp or a named post-Kakusei polity.
 if(last==='royaume de kumo'||last==='royaume hattori'||last==='republique hattori')return 'Kumo';
 if(last==='rebellion'||last==='rebelle')return 'Rébellion';
 if(/^independant(?:e|s|es)?$/.test(last)||/^kaguya independants\b/.test(last))return 'Indépendants';
 if(last==='civil'||last==='civile')return 'Civil';
 return 'Inconnu';
}
export function catalogNavigation(characters){
 const count=(mode,value)=>characters.filter(p=>(mode==='pre'?originClan(p):postCamp(p))===value).length;
 const button=(mode,value,label,n)=>'<button type="button" class="catalog-filter" data-catalog-filter="'+esc(value)+'" data-filter-mode="'+mode+'" aria-pressed="'+(value==='all')+'"><span>'+esc(label)+'</span><small>'+n+'</small></button>';
 const all=mode=>button(mode,'all','Tous les personnages',characters.length);
 return '<section class="catalog-navigation" aria-label="Explorer les personnages"><div class="catalog-modes" role="group" aria-label="Mode de navigation"><button type="button" data-catalog-mode="pre" aria-pressed="true"><strong>Pré-Kakusei</strong><small>Clans d’origine</small></button><button type="button" data-catalog-mode="post" aria-pressed="false"><strong>Post-Kakusei</strong><small>Camps et appartenances</small></button></div><div data-catalog-panel="pre"><p class="catalog-help">Retrouvez les personnages selon leur clan ou espèce d’origine, indépendamment de leurs allégeances ultérieures.</p>'+all('pre')+'<div class="catalog-origin-groups">'+originGroups.map(([label,clans])=>'<section class="catalog-origin-group"><h2>'+esc(label)+'</h2><div class="catalog-filters">'+clans.map(c=>button('pre',c,c,count('pre',c))).join('')+'</div></section>').join('')+'</div></div><div data-catalog-panel="post" hidden><p class="catalog-help">Le dernier camp post-Kakusei attesté prime sur les anciennes appartenances. Un camp non établi est classé dans Inconnu.</p><div class="catalog-filters">'+all('post')+camps.map(c=>button('post',c,c==='Empire'?'Empire de Teikoku':c==='Kumo'?'Royaume de Kumo':c,count('post',c))).join('')+'</div></div></section>';
}
