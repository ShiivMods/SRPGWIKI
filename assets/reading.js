// Reading status stays in this browser, scoped to this site.
(()=>{
 const key='srpgwiki:read:v1';
 const buttons=[...document.querySelectorAll('.read-toggle[data-read-id]')];
 const entries=[...document.querySelectorAll('[data-reading-entry]')];
 const progress=document.querySelector('#reading-progress');
 const valid=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
 let temporary=new Set(), unavailable=false;
 function load(){
  try{
   const stored=localStorage.getItem(key);
   let values=[];
   try{values=JSON.parse(stored||'[]');}catch{}
   temporary=new Set(Array.isArray(values)?values.filter(valid):[]);
   unavailable=false;
  }catch{unavailable=true;}
  return temporary;
 }
 function save(values){
  temporary=values;
  try{localStorage.setItem(key,JSON.stringify([...values].sort()));unavailable=false;}
  catch{unavailable=true;}
 }
 function render(){
  const values=temporary;
  for(const button of buttons){
   const read=values.has(button.dataset.readId);
   button.hidden=false;
   button.setAttribute('aria-pressed',String(read));
   button.textContent=read?'✓ Lu · Marquer comme non lu':'Marquer comme lu';
   const feedback=button.nextElementSibling;
   if(feedback)feedback.textContent=unavailable?'Stockage local indisponible : statut conservé uniquement sur cette page.':'';
  }
  let count=0;
  for(const row of entries){
   const read=values.has(row.dataset.readingEntry);
   if(read)count++;
   const indicator=row.querySelector('.read-indicator');
   if(indicator){indicator.hidden=!read;indicator.textContent=read?'✓ Lu':'';}
  }
  if(progress){progress.hidden=false;progress.textContent=count+' / '+entries.length+' articles lus';}
 }
 for(const button of buttons){
  button.addEventListener('click',()=>{
   // Read the latest state before modifying it to preserve changes from other tabs.
   const values=new Set(unavailable?temporary:load()),id=button.dataset.readId;
   if(!valid(id))return;
   if(values.has(id))values.delete(id);else values.add(id);
   save(values);render();
  });
 }
 window.addEventListener('storage',event=>{if(event.key===key||event.key===null){load();render();}});
 window.addEventListener('pageshow',()=>{if(!unavailable)load();render();});
 load();render();
})();
