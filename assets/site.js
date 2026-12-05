const search=document.querySelector('#search');
if(search){
 const entries=[...document.querySelectorAll('.index-entry')], count=document.querySelector('#search-count');
 const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 function filter(){const q=normalize(search.value.trim());let n=0;for(const row of entries){row.hidden=!normalize(row.dataset.name).includes(q);if(!row.hidden)n++;}count.textContent=n+' personnage'+(n>1?'s':'');}
 search.addEventListener('input',filter);filter();
}
