(function browser(){
 const norm=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
 for(const root of document.querySelectorAll('[data-tx-catalog]')){
  const get=k=>root.querySelector('[data-tx-'+k+']'),grid=get('grid'),cards=[...grid.children],search=get('search'),group=get('group'),category=get('category'),rank=get('rank'),sort=get('sort');
  const controls=root.querySelector('.tx-controls'),results=root.querySelector('.tx-results'),pager=get('pagination');let page=1;const size=36;
  const catOptions=[...category.options].map(o=>({value:o.value,text:o.textContent}));
  function syncCategories(){const old=category.value,allowed=new Set(cards.filter(c=>!group.value||c.dataset.group===group.value).map(c=>c.dataset.category));category.replaceChildren(...catOptions.filter(o=>!o.value||allowed.has(o.value)).map(o=>new Option(o.text,o.value)));category.value=allowed.has(old)?old:'';}
  function render(){
   const terms=norm(search.value).split(/\s+/).filter(Boolean);
   const filtered=cards.filter(c=>terms.every(t=>norm(c.dataset.search).includes(t))&&(!group.value||c.dataset.group===group.value)&&(!category.value||c.dataset.category===category.value)&&(!rank.value||c.dataset.rank===rank.value));
   const byName=(a,b)=>a.dataset.name.localeCompare(b.dataset.name,'fr');filtered.sort((a,b)=>sort.value==='rank'?Number(a.dataset.rankOrder)-Number(b.dataset.rankOrder)||byName(a,b):sort.value==='uses'?Number(b.dataset.count)-Number(a.dataset.count)||byName(a,b):sort.value==='users'?Number(b.dataset.users)-Number(a.dataset.users)||byName(a,b):byName(a,b));
   const max=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(max,Math.max(1,page));
   const visible=filtered.slice((page-1)*size,page*size);for(const c of cards)c.hidden=true;
   for(const c of visible){c.hidden=false;grid.append(c);}
   get('status').textContent=filtered.length+' technique'+(filtered.length===1?'':'s')+' sur '+cards.length;
   get('empty').hidden=filtered.length!==0;pager.hidden=max===1;get('page').textContent='Page '+page+' / '+max;get('prev').disabled=page===1;get('next').disabled=page===max;
  }
  search.addEventListener('input',()=>{page=1;render();});for(const el of [group,category,rank,sort])el.addEventListener('change',()=>{if(el===group)syncCategories();page=1;render();});
  get('reset').addEventListener('click',()=>{search.value=group.value=category.value=rank.value='';sort.value='rank';syncCategories();page=1;render();});
  for(const [k,delta] of [['prev',-1],['next',1]])get(k).addEventListener('click',()=>{page+=delta;render();root.scrollIntoView({block:'start'});});
  controls.hidden=false;results.hidden=false;syncCategories();render();
 }
})();
