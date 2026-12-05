import {esc} from './markdown.mjs';

export function editorialSource(source,p){
 // Technical audit sections remain in the source files, never in the published article.
 let s=source.replace(/\r\n?/g,'\n').replace(/^##\s+(?:\d+\.\s+)?(?:Vérification du corpus|État de validation de l'analyse|Validation de l’analyse)\s*\n[\s\S]*?(?=^##\s|$(?![\s\S]))/gmi,'');
 if(p.id==='kitto-kyoko'){
   const block=(from,to,id)=>{const a=s.indexOf(from),b=s.indexOf(to,a+from.length);if(a<0||b<0)throw Error('Bloc éditorial introuvable : '+id);s=s.slice(0,a)+'[[viz:'+id+']]\n\n'+s.slice(b);};
   const marker=(re,id)=>{if(!re.test(s))throw Error('Graphique introuvable : '+id);s=s.replace(re,'[[viz:'+id+']]');};
   block('I\n\nAn -16','Ma première conclusion','eras');
   block('Amour et admiration du père','Les quatre RPs','identity');
   marker(/^\*Graphique original : loyauté envers Konoha.*\*$/m,'early');
   s=s.replace("#### Le cycle de culpabilité de Kyoko\n","#### Le cycle de culpabilité de Kyoko\n\n[[viz:guilt]]\n");
   s=s.replace("#### La naissance du trio Kyoko, Miyuka et Kohana\n","#### La naissance du trio Kyoko, Miyuka et Kohana\n\n[[viz:trio]]\n");
   block('**Kyoko, an -3**','Dans [Les dures Lois','reproduction');
   block('Découverte des origines du cycle','La confrontation avec le corps de Wattan','paths');
   marker(/^\*Graphique original : culpabilité,.*\*$/m,'psychology');
   marker(/^\*Graphique original : humanisme,.*\*$/m,'ideology-values');
   marker(/^\*Graphique original : pragmatisme,.*\*$/m,'ideology-methods');
   block('An 8\n\nHumanisme','Pour les années dépourvues','radar');
   block('Affectif\n\nCompagnonnage','Relations structurantes sélectionnées.','network');
   block('Kitto Wattan\n\n10/10','Ces notes évaluent','relation-importance');
   block('**Le père de Kyoko**','Kohana représente probablement','transmission');
   block('**Ancienne Kyoko**','Le maintien de la narration','writing');
   block('Évaluation narrative de Kitto Kyoko','### Évaluation par ère','scores');
   block('**Échelle personnelle**','Son évolution accompagne','lore');
 }
 // Numbering is an old export convention, not a component of the prose.
 return s.replace(/^##\s+\d+\.\s+/gm,'## ');
}
const h=(s)=>esc(s);
const card=(item)=>'<div class="diagram-card"><strong>'+h(item[0])+'</strong>'+(item[1]?'<span>'+h(item[1])+'</span>':'')+(Array.isArray(item[2])?'<ul>'+item[2].map(x=>'<li>'+h(x)+'</li>').join('')+'</ul>':typeof item[2]==='string'&&!/^[a-z-]+$/.test(item[2])?'<p>'+h(item[2])+'</p>':'')+'</div>';
const link=(id,inner,chars)=>chars.some(x=>x.id===id)?'<a href="/personnages/'+h(id)+'/">'+inner+'</a>':inner;
export function relationsHeader(p,chars){
 const groups=p.r.groups||[];if(!groups.length)return '';
 return '<section class="relationship-header" aria-label="Relations du personnage"><h2>Relations</h2>'+groups.map(g=>'<div class="relationship-group"><h3>'+h(g.label)+'</h3><div class="relationship-row">'+g.targets.map(id=>{const x=p.r.links.find(x=>x.target===id);if(!x)return '';const name=x.name||id, initials=name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(),avatar=p.miniAvatars?.[id];const picture=avatar?'<img src="'+h(avatar)+'" alt="" width="100" height="100">':'<span class="mini-missing" aria-hidden="true">'+h(initials)+'</span>';const inside=picture+'<span class="mini-name">'+h(name)+'</span>';return '<div class="relationship-person">'+link(id,inside,chars)+'</div>';}).join('')+'</div></div>').join('')+'</section>';
}
export function renderEditorial(html,p,chars){
 const color={Affectif:'#54708c',Compagnonnage:'#527a65',Idéologique:'#866798',Fondateur:'#82776a'};
 const svgText=(x,y,label,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" '+extra+'>'+h(label)+'</text>';
 function box(x,y,w,hh,items,stroke='#9c8b73'){
  return '<rect x="'+(x-w/2)+'" y="'+(y-hh/2)+'" width="'+w+'" height="'+hh+'" rx="10" fill="#faf7ef" stroke="'+stroke+'" stroke-width="1.7"/>'+items.map((v,j)=>svgText(x,y+(j-(items.length-1)/2)*21+5,v,j===0?'font-weight="600"':'font-size="13"')).join('');
 }
 const svg=(content,view,label)=>'<svg class="diagram-svg" viewBox="'+view+'" role="img" aria-label="'+h(label)+'" xmlns="http://www.w3.org/2000/svg"><g font-family="system-ui,sans-serif" font-size="16" fill="#302c27">'+content+'</g></svg>';
 const arrow='<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#9c8b73"/></marker></defs>';
 function diagram(id){
  const d=p.n.diagrams?.[id];if(!d)return '';
  if(d.type==='flow')return '<figure class="editorial-diagram flow-diagram">'+d.items.map((it,j)=>(j?'<span class="flow-arrow" aria-hidden="true">↓</span>':'')+card(it)).join('')+'</figure>';
  if(d.type==='compare'||d.type==='branch')return '<figure class="editorial-diagram">'+(d.center?'<div class="diagram-origin">'+h(d.center)+' ↓</div>':'')+'<div class="diagram-columns">'+d.items.map(card).join('')+'</div></figure>';
  if(d.type==='cycle'){
   const pos=[[310,60],[485,175],[450,350],[170,350],[135,175]], edges=['M405 62 Q490 80 485 126','M495 222 Q518 278 466 302','M350 350 L278 350','M150 304 Q75 270 120 222','M135 128 Q130 63 210 60'];
   return '<figure class="editorial-diagram">'+svg(arrow+edges.map(e=>'<path d="'+e+'" fill="none" stroke="#9c8b73" stroke-width="2.6" marker-end="url(#arrow)"/>').join('')+d.items.map((it,j)=>box(...pos[j],190,78,it)).join('')+d.center.map((t,j)=>svgText(310,200+j*20,t,'font-size="15" font-weight="600"')).join(''),'0 0 620 405','Cycle de culpabilité')+'</figure>';
  }
  if(d.type==='triangle'){
   const pos=[[310,64],[125,320],[495,320]];
   const inner='<path d="M310 106 L125 275 L495 275 Z" fill="none" stroke="#a39380" stroke-width="2"/>'+svgText(310,213,d.center,'font-weight="600"')+svgText(116,170,'Confrontation','font-size="13"')+svgText(116,188,'idéologique','font-size="13"')+svgText(504,170,'Transmission','font-size="13"')+svgText(504,188,'et protection','font-size="13"')+d.items.map((it,j)=>{const markup=box(...pos[j],205,82,it.slice(0,2),['#866798','#a46554','#9a6385'][j]);return chars.some(c=>c.id===it[2])?'<a href="/personnages/'+h(it[2])+'/">'+markup+'</a>':markup;}).join('');
   return '<figure class="editorial-diagram">'+svg(inner,'0 0 620 375','Kyoko, Miyuka et Kohana')+'</figure>';
  }
  return '';
 }
 function network(){
  const nodes=p.r.network||[];if(!nodes.length)return '';
  const c=[310,315];
  const inner=nodes.map(o=>'<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+o.x+'" y2="'+o.y+'" stroke="'+color[o.category]+'" stroke-width="3" opacity=".7"/>').join('')+'<circle cx="310" cy="315" r="63" fill="#ede5ef" stroke="#866798" stroke-width="2"/>'+svgText(310,310,p.name.split(' ')[0],'font-weight="600"')+svgText(310,332,p.name.split(' ').slice(1).join(' '),'font-weight="600"')+nodes.map(o=>{const b=box(o.x,o.y,132,46,[o.label],color[o.category]);return chars.some(c=>c.id===o.target)?'<a href="/personnages/'+h(o.target)+'/">'+b+'</a>':b;}).join('');
  return '<figure class="editorial-diagram">'+svg(inner,'0 0 620 610','Cartographie des relations')+'<figcaption class="legend">'+Object.entries(color).map(([k,v])=>'<span style="--series:'+v+'">'+h(k)+'</span>').join('')+'</figcaption></figure>';
 }
 function eras(){return '<div class="era-timeline">'+(p.n.eras||[]).map(e=>'<div class="era-card"><span class="era-number">'+h(e.id)+'</span><div><span class="era-period">'+h(e.period)+' · '+h(e.rps)+' RPs</span><strong>'+h(e.label)+'</strong><p>'+h(e.description)+'</p></div></div>').join('')+'</div>';}
 return html.replace(/<div data-viz="([a-z-]+)"><\/div>/g,(m,id)=>id==='eras'?eras():id==='network'?network():p.n.diagrams?.[id]?diagram(id):m);
}
