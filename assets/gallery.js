const dialog=document.querySelector('.gallery-dialog');
if(dialog&&typeof dialog.showModal==='function'){
 const links=[...document.querySelectorAll('.gallery-image')];
 const picture=dialog.querySelector('img'),title=dialog.querySelector('#gallery-title'),position=dialog.querySelector('[data-gallery-position]'),original=dialog.querySelector('[data-gallery-original]'),close=dialog.querySelector('[data-gallery-close]'),prev=dialog.querySelector('[data-gallery-prev]'),next=dialog.querySelector('[data-gallery-next]');
 let index=0,trigger=null;
 function show(i){
  index=(i+links.length)%links.length;
  const link=links[index];title.textContent=link.dataset.galleryTitle;picture.alt=link.dataset.galleryTitle;picture.src=link.href;original.href=link.href;position.textContent=(index+1)+' / '+links.length;
 }
 for(const [i,link] of links.entries())link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();trigger=link;show(i);dialog.showModal();close.focus();
 });
 close.addEventListener('click',()=>dialog.close());
 prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));}});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{picture.removeAttribute('src');trigger?.focus();});
}
