const search=document.querySelector('#search');
if(search){
 const entries=[...document.querySelectorAll('.index-entry')], count=document.querySelector('#search-count'), sort=document.querySelector('#character-sort'), list=document.querySelector('.index-list');
 const modeButtons=[...document.querySelectorAll('[data-catalog-mode]')],filterButtons=[...document.querySelectorAll('[data-catalog-filter]')],panels=[...document.querySelectorAll('[data-catalog-panel]')],sortControl=document.querySelector('#catalog-sort-control'),heading=document.querySelector('#catalog-results-title'),empty=document.querySelector('#catalog-empty');
 let mode='pre',selection='all',previousSort=sort?.value||'name-asc';
 const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const byName=(a,b)=>a.dataset.sortName.localeCompare(b.dataset.sortName,'fr');
 function filter(){const q=normalize(search.value.trim());let n=0;for(const row of entries){const matches=mode==='scores'||selection==='all'||(mode==='pre'?row.dataset.origin:row.dataset.camp)===selection;row.hidden=!matches||!normalize(row.dataset.name).includes(q);if(!row.hidden)n++;}count.textContent=n+' personnage'+(n>1?'s':'');if(empty)empty.hidden=n!==0;}
 function reorder(){
  const [key,direction]=(mode==='scores'?'score-desc':sort?.value||'name-asc').split('-'), sign=direction==='desc'?-1:1;
  entries.sort((a,b)=>{
   if(key==='name')return sign*byName(a,b);
   const av=a.dataset[key],bv=b.dataset[key],am=av===''||av===undefined,bm=bv===''||bv===undefined;
   if(am||bm)return am===bm?byName(a,b):am?1:-1;
   // Reverse exact-score ties too, while keeping missing values last in both directions.
   return sign*(Number(av)-Number(bv))||(key==='score'?sign:1)*byName(a,b);
  });
  for(const row of entries)list.append(row);
 }
 function sync(){
  for(const button of modeButtons)button.setAttribute('aria-pressed',String(button.dataset.catalogMode===mode));
  for(const panel of panels)panel.hidden=panel.dataset.catalogPanel!==mode;
  for(const button of filterButtons)button.setAttribute('aria-pressed',String(button.dataset.filterMode===mode&&button.dataset.catalogFilter===selection));
  if(sortControl)sortControl.hidden=mode==='scores';
  if(heading)heading.textContent=mode==='scores'?'Classement narratif':selection==='all'?'Tous les personnages':selection;
  reorder();filter();
 }
 for(const button of modeButtons)button.addEventListener('click',()=>{
  const next=button.dataset.catalogMode;if(next===mode)return;
  if(mode!=='scores')previousSort=sort?.value||'name-asc';
  mode=next;selection='all';
  if(sort)sort.value=mode==='scores'?'score-desc':previousSort;
  search.value='';sync();
 });
 for(const button of filterButtons)button.addEventListener('click',()=>{
  if(button.dataset.filterMode!==mode)return;
  selection=button.dataset.catalogFilter;sync();
 });
 search.addEventListener('input',filter);sort?.addEventListener('change',reorder);reorder();filter();
}
const header=document.querySelector('header'), side=document.querySelector('.profile-side');
const sections=[...document.querySelectorAll('.toc a[href^="#"]')].map(link=>({link,target:document.getElementById(link.getAttribute('href').slice(1))})).filter(x=>x.target);
let active=null,queued=false;
function refresh(){
 queued=false;
 const height=header?.getBoundingClientRect().height||0;
 document.documentElement.style.setProperty('--header-height',height+'px');
 if(!sections.length)return;
 const threshold=height+24;
 let chosen=sections[0];
 for(const item of sections){if(item.target.getBoundingClientRect().top<=threshold)chosen=item;else break;}
 if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4)chosen=sections.at(-1);
 if(active===chosen)return;
 if(active)active.link.removeAttribute('aria-current');
 chosen.link.setAttribute('aria-current','location');active=chosen;
 if(side&&getComputedStyle(side).position==='sticky'){
  const box=side.getBoundingClientRect(), item=chosen.link.getBoundingClientRect();
  if(item.top<box.top)side.scrollTop+=item.top-box.top-8;
  else if(item.bottom>box.bottom)side.scrollTop+=item.bottom-box.bottom+8;
 }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
if(header&&'ResizeObserver' in window)new ResizeObserver(schedule).observe(header);
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('hashchange',schedule);window.addEventListener('load',schedule);refresh();
