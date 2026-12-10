import {esc} from './markdown.mjs';

const safeHref=href=>typeof href==='string'&&/^\/(?:[a-z0-9-]+\/)*$/.test(href);

// Ordre éditorial décroissant ; aucune génération à partir des commits.
export function renderNews(entries){
 if(!Array.isArray(entries))throw new Error('Nouveautés : liste attendue');
 const recent=entries.map((item,index)=>{
  if(!item||typeof item!=='object'||!['title','date'].every(k=>typeof item[k]==='string'&&item[k].trim()))throw new Error('Nouveauté incomplète : '+(index+1));
  if(item.description!==undefined&&(typeof item.description!=='string'||!item.description.trim()))throw new Error('Description de nouveauté invalide');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(item.date))throw new Error('Date de nouveauté invalide : '+item.date);
  const date=new Date(item.date+'T00:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==item.date)throw new Error('Date de nouveauté invalide : '+item.date);
  if(item.href!==undefined&&!safeHref(item.href))throw new Error('Lien de nouveauté invalide');
  if(item.links!==undefined&&(!Array.isArray(item.links)||!item.links.length||item.links.some(link=>!link||typeof link.label!=='string'||!link.label.trim()||!safeHref(link.href))))throw new Error('Liens de nouveauté invalides');
  return {...item,dateLabel:new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(date)};
 }).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 return '<aside class="home-news" aria-labelledby="home-news-title"><h2 id="home-news-title">Nouveautés</h2>'+(
 recent.length?'<ol class="home-news-list">'+recent.map(item=>'<li class="home-news-item"><time datetime="'+esc(item.date)+'">'+esc(item.dateLabel)+'</time><h3>'+(item.href?'<a href="'+esc(item.href)+'">'+esc(item.title)+'</a>':esc(item.title))+'</h3>'+(item.description?'<p>'+esc(item.description)+'</p>':'')+(item.links?'<p class="home-news-links">'+item.links.map(link=>'<a href="'+esc(link.href)+'">'+esc(link.label)+'</a>').join(', ')+'</p>':'')+'</li>').join('')+'</ol>':'<p class="home-news-empty">Aucune nouveauté pour le moment.</p>')+'</aside>';
}
