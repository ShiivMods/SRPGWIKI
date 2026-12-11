const grid=document.querySelector('.gallery-grid');
if(grid){
 const cards=[...grid.querySelectorAll('.gallery-card')],sort=document.querySelector('#gallery-sort'),filters=[...document.querySelectorAll('[data-gallery-filter]')],search=document.querySelector('#gallery-search'),count=document.querySelector('.gallery-count'),selected=document.querySelector('#gallery-selected'),empty=document.querySelector('.gallery-empty');
 const key='srpg-gallery-ratings:v1';
 let ratings={};
 try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))ratings=saved;}catch{}
 const src=c=>c.querySelector('.gallery-image').getAttribute('href');
 const rating=c=>{const n=ratings[src(c)];return Number.isInteger(n)&&n>=1&&n<=5?n:0};
 const newest=(a,b)=>b.dataset.galleryDate.localeCompare(a.dataset.galleryDate)||Number(b.dataset.galleryEra)-Number(a.dataset.galleryEra)||Number(b.dataset.galleryScene)-Number(a.dataset.galleryScene)||src(a).localeCompare(src(b));
 const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const characters=new Map(cards.map(c=>[c,JSON.parse(c.dataset.galleryCharacters)]));
 function update(){
  const wanted=filters.filter(f=>f.checked).map(f=>f.value);
  const ordered=[...cards].sort((a,b)=>sort.value==='rated'?rating(b)-rating(a)||newest(a,b):sort.value==='old'?-newest(a,b):newest(a,b));
  let n=0;
  for(const c of ordered){
   c.hidden=!wanted.every(name=>characters.get(c).includes(name));if(!c.hidden)n++;
   grid.append(c);
  }
  count.textContent=n+' illustration'+(n!==1?'s':'')+(n!==cards.length?' sur '+cards.length:'');
  selected.textContent=wanted.length?'('+wanted.length+')':'';empty.hidden=n!==0;
 }
 function paint(c){const n=rating(c);for(const b of c.querySelectorAll('[data-gallery-rate]')){const v=Number(b.dataset.galleryRate);if(!v){b.hidden=!n;continue;}b.textContent=v<=n?'★':'☆';b.classList.toggle('is-rated',v<=n);b.setAttribute('aria-pressed',String(v===n));}}
 for(const c of cards){
  paint(c);
  for(const b of c.querySelectorAll('[data-gallery-rate]'))b.addEventListener('click',()=>{const v=Number(b.dataset.galleryRate);if(v)ratings[src(c)]=v;else delete ratings[src(c)];try{localStorage.setItem(key,JSON.stringify(ratings));}catch{document.querySelector('.gallery-help').textContent='Les notes sont personnelles. Le stockage du navigateur est indisponible : elles ne seront pas conservées.';}paint(c);if(sort.value==='rated')update();});
 }
 for(const f of filters)f.addEventListener('change',update);
 search.addEventListener('input',()=>{const q=normalize(search.value.trim());for(const f of filters)f.closest('label').hidden=!normalize(f.value).includes(q);});
 document.querySelector('[data-gallery-reset]').addEventListener('click',()=>{for(const f of filters){f.checked=false;f.closest('label').hidden=false;}search.value='';update();});
 sort.addEventListener('change',update);update();
 const dialog=document.querySelector('.gallery-dialog');
 if(dialog&&typeof dialog.showModal==='function'){
  const picture=dialog.querySelector('img'),title=dialog.querySelector('#gallery-title'),position=dialog.querySelector('[data-gallery-position]'),original=dialog.querySelector('[data-gallery-original]'),close=dialog.querySelector('[data-gallery-close]'),prev=dialog.querySelector('[data-gallery-prev]'),next=dialog.querySelector('[data-gallery-next]');
  let links=[],index=0,trigger=null;
  function show(i){index=(i+links.length)%links.length;const link=links[index];title.textContent=link.dataset.galleryTitle;picture.alt=link.dataset.galleryTitle;picture.src=link.href;original.href=link.href;position.textContent=(index+1)+' / '+links.length;}
  for(const c of cards){const link=c.querySelector('.gallery-image');link.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();trigger=link;links=[...grid.querySelectorAll('.gallery-card:not([hidden]) .gallery-image')];show(links.indexOf(link));dialog.showModal();close.focus();});}
  close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));}});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{picture.removeAttribute('src');trigger?.focus();});
 }
}
