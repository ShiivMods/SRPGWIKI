import {esc} from './markdown.mjs';

export function editorialSource(source){
 // Normalize cross-platform line endings. No character-specific text transformations.
 return source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
}
const h=(s)=>esc(s);
const card=(item)=>'<div class="diagram-card"><strong>'+h(item[0])+'</strong>'+(item[1]?'<span>'+h(item[1])+'</span>':'')+(Array.isArray(item[2])?'<ul>'+item[2].map(x=>'<li>'+h(x)+'</li>').join('')+'</ul>':typeof item[2]==='string'&&!/^[a-z-]+$/.test(item[2])?'<p>'+h(item[2])+'</p>':'')+'</div>';
const link=(id,inner,chars)=>chars.some(x=>x.id===id)?'<a href="/personnages/'+h(id)+'/">'+inner+'</a>':inner;
export function relationsHeader(p,chars,miniAvatars=new Map()){
 const groups=p.r.groups||[];if(!groups.length)return '';
 return '<section class="relationship-header" aria-label="Relations du personnage"><h2>Relations</h2>'+groups.map(g=>'<div class="relationship-group"><h3>'+h(g.label)+'</h3><div class="relationship-row">'+g.targets.map(id=>{const x=p.r.links.find(x=>x.target===id);if(!x)return '';const name=x.name||id, initials=name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(),avatar=chars.find(c=>c.id===id)?.miniAvatar??miniAvatars.get(id);const picture=avatar?'<img src="'+h(avatar)+'" alt="" width="100" height="100">':'<span class="mini-missing" aria-hidden="true">'+h(initials)+'</span>';const inside=picture+'<span class="mini-name">'+h(name)+'</span>';return '<div class="relationship-person">'+link(id,inside,chars)+'</div>';}).join('')+'</div></div>').join('')+'</section>';
}
export function renderEditorial(html,p,chars){
 const color={Affectif:'#85a9cd',Compagnonnage:'#90b99e',Idéologique:'#bda0d3',Fondateur:'#b7a89b',Antagonisme:'#d99a87'};
 const svgText=(x,y,label,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" '+extra+'>'+h(label)+'</text>';
 function box(x,y,w,hh,items,stroke='#b49d86'){
  return '<rect x="'+(x-w/2)+'" y="'+(y-hh/2)+'" width="'+w+'" height="'+hh+'" rx="10" fill="#303034" stroke="'+stroke+'" stroke-width="1.7"/>'+items.map((v,j)=>svgText(x,y+(j-(items.length-1)/2)*21+5,v,j===0?'font-weight="600"':'font-size="13"')).join('');
 }
 const svg=(content,view,label)=>'<svg class="diagram-svg" viewBox="'+view+'" role="img" aria-label="'+h(label)+'" xmlns="http://www.w3.org/2000/svg"><g font-family="system-ui,sans-serif" font-size="16" fill="#ded9d2">'+content+'</g></svg>';
 const arrow='<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#b49d86"/></marker></defs>';
 function diagram(id){
  const d=p.n.diagrams?.[id];if(!d)return '';
  if(d.type==='flow')return '<figure class="editorial-diagram flow-diagram">'+d.items.map((it,j)=>(j?'<span class="flow-arrow" aria-hidden="true">↓</span>':'')+card(it)).join('')+'</figure>';
  if(d.type==='compare'||d.type==='branch')return '<figure class="editorial-diagram">'+(d.center?'<div class="diagram-origin">'+h(d.center)+' ↓</div>':'')+'<div class="diagram-columns">'+d.items.map(card).join('')+'</div></figure>';
  if(d.type==='cycle'){
   const pos=[[310,60],[485,175],[450,350],[170,350],[135,175]], edges=['M405 62 Q490 80 485 126','M495 222 Q518 278 466 302','M350 350 L278 350','M150 304 Q75 270 120 222','M135 128 Q130 63 210 60'];
   return '<figure class="editorial-diagram">'+svg(arrow+edges.map(e=>'<path d="'+e+'" fill="none" stroke="#b49d86" stroke-width="2.6" marker-end="url(#arrow)"/>').join('')+d.items.map((it,j)=>box(...pos[j],190,78,it)).join('')+(Array.isArray(d.center)?d.center:[d.center||'']).map((t,j)=>svgText(310,200+j*20,t,'font-size="15" font-weight="600"')).join(''),'0 0 620 405',d.title||'Diagramme cyclique')+'</figure>';
  }
  if(d.type==='triangle'){
   const pos=[[310,64],[125,320],[495,320]];
   const inner='<path d="M310 106 L125 275 L495 275 Z" fill="none" stroke="#b8a494" stroke-width="2"/>'+svgText(310,213,d.center,'font-weight="600"')+(d.edges||[]).slice(0,2).map((label,j)=>String(label).split(/\s+/).reduce((a,w)=>{if(!a.length||a.at(-1).length+w.length>19)a.push(w);else a[a.length-1]+=' '+w;return a;},[]).map((line,k)=>svgText(j?504:116,170+k*18,line,'font-size="13"')).join('')).join('')+d.items.map((it,j)=>{const markup=box(...pos[j],205,82,it.slice(0,2),['#bda0d3','#d99a87','#cf9fbe'][j]);return chars.some(c=>c.id===it[2])?'<a href="/personnages/'+h(it[2])+'/">'+markup+'</a>':markup;}).join('');
   return '<figure class="editorial-diagram">'+svg(inner,'0 0 620 375',d.title||'Diagramme triangulaire')+'</figure>';
  }
  return '';
 }
 function network(){
  const nodes=p.r.network||[];if(!nodes.length)return '';
  // Retain editorial labels and categories; use a collision-free, symmetric layout.
  // The older coordinates were hand-authored on inconsistent canvases.
  const oldRects=nodes.map(o=>[o.x-66,o.y-23,132,46]);
  const overlaps=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
  const oldCenter=[247,252,126,126];
  const safeLegacy=nodes.every((o,j)=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=66&&o.x<=554&&o.y>=23&&o.y<=587&&String(o.label||'').length<=16&&!overlaps(oldRects[j],oldCenter)&&!oldRects.some((r,k)=>k!==j&&overlaps(r,oldRects[j])));
  const W=safeLegacy?620:720,boxW=safeLegacy?132:218,boxH=safeLegacy?46:54,gap=20,rows=Math.ceil(nodes.length/2),H=safeLegacy?610:Math.max(300,rows*(boxH+gap)+44),c=safeLegacy?[310,315]:[W/2,H/2];
  const cats=[...new Set(nodes.map(o=>o.category).filter(Boolean))],fallback=['#84b2ed','#8ec99b','#e6a079','#c4a0d8','#e68d8a','#7bc6bd','#e0c46e','#c7b8a7'];
  const colors=Object.fromEntries(cats.map((k,j)=>[k,color[k]||fallback[j%fallback.length]]));
  const split=(s,max=23)=>String(s??'').split(/\s+/).reduce((a,w)=>{if(!a.length||a.at(-1).length+w.length+1>max)a.push(w);else a[a.length-1]+=' '+w;return a;},[]);
  const laid=safeLegacy?nodes:nodes.map((o,j)=>({...o,x:j%2?W-128:128,y:22+boxH/2+Math.floor(j/2)*(boxH+gap)}));
  const lines=laid.map(o=>'<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+o.x+'" y2="'+o.y+'" stroke="'+(colors[o.category]||'#b49d86')+'" stroke-width="2" opacity=".65"/>').join('');
  const central=safeLegacy?'<circle cx="310" cy="315" r="63" fill="#43364a" stroke="#bda0d3" stroke-width="2"/>'+svgText(310,310,p.name.split(' ')[0],'font-weight="600"')+svgText(310,332,p.name.split(' ').slice(1).join(' '),'font-weight="600"'):'<rect x="'+(c[0]-99)+'" y="'+(c[1]-43)+'" width="198" height="86" rx="18" fill="#43364a" stroke="#bda0d3" stroke-width="2"/>'+split(p.name,21).map((t,j,a)=>svgText(c[0],c[1]+(j-(a.length-1)/2)*20+5,t,'font-size="15" font-weight="600"')).join('');
  const boxes=laid.map(o=>{const words=safeLegacy?[o.label||o.target]:split(o.label||o.target);const markup=box(o.x,o.y,boxW,boxH,words,colors[o.category]||'#b49d86');return chars.some(c=>c.id===o.target)?'<a href="/personnages/'+h(o.target)+'/">'+markup+'</a>':markup;}).join('');
  return '<figure class="editorial-diagram">'+svg(lines+central+boxes,'0 0 '+W+' '+H,'Cartographie des relations')+'<figcaption class="legend">'+cats.map(k=>'<span style="--series:'+colors[k]+'">'+h(k)+'</span>').join('')+'</figcaption></figure>';
 }
 function eras(){if(!p.n.eras?.length)return '';return '<div class="era-timeline">'+(p.n.eras||[]).map(e=>'<div class="era-card"><span class="era-number">'+h(e.id)+'</span><div><span class="era-period">'+h(e.period)+(Number.isInteger(e.rps)?' · '+h(e.rps)+' RPs':'')+'</span><strong>'+h(e.label)+'</strong><p>'+h(e.description)+'</p></div></div>').join('')+'</div>';}
 return html.replace(/<div data-viz="([a-z-]+)"><\/div>/g,(m,id)=>id==='eras'?eras():id==='network'?network():p.n.diagrams?.[id]?diagram(id):m);
}
