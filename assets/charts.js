(()=>{const data=document.querySelector('#chart-data'),host=document.querySelector('#charts');if(!data||(!host&&!document.querySelector('[data-viz]')))return;
const d=JSON.parse(data.textContent),palette=['#84b2ed','#8ec99b','#e6a079','#e0c46e','#c4a0d8','#e68d8a','#7bc6bd','#c7b8a7'];
const node=(tag,text,parent)=>{const e=document.createElement(tag);if(text!==null)e.textContent=text;if(parent)parent.append(e);return e;};
const svg=(tag,attrs,parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;};
const panel=(title,key)=>{const target=d.inlineVisuals?document.querySelector('[data-viz="'+key+'"]'):host;const e=node('section',null,target);e.className='chart';node('h3',title,e);return e;};
const valid=x=>typeof x==='number'&&Number.isFinite(x);
const fmt=x=>valid(x)?x.toLocaleString('fr-FR',{maximumFractionDigits:2}):'ND';
const text=(s,x,y,content,extra={})=>{const el=svg('text',{x,y,fill:'#b3ada5','font-size':11,...extra},s);el.textContent=content;return el;};
const makeSvg=(p,title,viewBox)=>svg('svg',{viewBox,role:'img','aria-label':title},p);
if(d.corpus){
 const p=panel('Corpus étudié'), c=d.corpus;
 node('p',c.rps+' / '+c.indexedRps+' RPs · '+c.messages.toLocaleString('fr-FR')+' / '+c.indexedMessages.toLocaleString('fr-FR')+' messages · '+c.indexPages+' pages d’index',p);
 node('small',c.characterMessages+' interventions du personnage · '+c.otherMessages+' interventions des autres personnages · An '+c.firstYear+' à '+c.lastYear,p);
}
function extraBars(title,items,max,caption){
 if(!items?.length)return;
 const p=panel(title,'relation-importance');
 for(const item of items){const row=node('div',null,p);row.className='bar-row';node('span',item.label,row);const t=node('div',null,row);t.className='track';const b=node('i',null,t);b.style.width=(item.value/max*100)+'%';node('span',fmt(item.value)+(max===10?' / 10':''),row);if(item.detail){const sub=node('p',item.detail,row);sub.className='bar-description';}}
 node('small',caption,p);
}
extraBars('Importance narrative des relations',d.relationImportance?.map(o=>({...o,detail:d.relationDetails.find(r=>(r.name||r.target)===o.label)?.description})),10,'Importance dans la construction du personnage, non mesure de l’affection ou de la réciprocité.');
const bars=panel('Notes narratives','scores');
if(d.criteria.every(x=>valid(x.value))){const total=d.criteria.reduce((s,x)=>s+x.value,0);const overall=node('div',(Math.round(total/d.criteria.length*10)/10).toLocaleString('fr-FR',{minimumFractionDigits:1})+' / 10',bars);overall.className='chart-overall';node('small','Total : '+fmt(total)+' / '+(d.criteria.length*10),bars);}
if(!d.criteria.some(x=>valid(x.value)))node('p','Aucune note renseignée.',bars);
else for(const c of d.criteria){const row=node('div',null,bars);row.className='bar-row';node('span',c.label,row);const t=node('div',null,row);t.className='track';const b=node('i',null,t);b.style.width=(valid(c.value)?c.value*10:0)+'%';node('span',fmt(c.value),row);}
const radar=panel('Profil idéologique'+(Number.isInteger(d.currentYear)?' · An '+d.currentYear:''),'radar');
if(!d.axes.some(k=>valid(d.current[k])))node('p','Aucune note idéologique renseignée.',radar);
else{
 const s=makeSvg(radar,'Radar idéologique','0 0 420 340'),cx=210,cy=170,R=105;
 const pt=(j,v)=>[cx+Math.sin(j*Math.PI/4)*R*v/10,cy-Math.cos(j*Math.PI/4)*R*v/10];
 for(const v of [2,4,6,8,10])svg('polygon',{points:d.axes.map((_,j)=>pt(j,v).join(',')).join(' '),fill:'none',stroke:'#5f5a5b'},s);
 d.axes.forEach((k,j)=>{const [x,y]=pt(j,10),[lx,ly]=pt(j,13);svg('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#5f5a5b'},s);text(s,lx,ly,k,{'text-anchor':j===0||j===4?'middle':j<4?'start':'end'});});
 if(d.axes.every(k=>valid(d.current[k])))svg('polygon',{points:d.axes.map((k,j)=>pt(j,d.current[k]).join(',')).join(' '),fill:'#d6a58e','fill-opacity':'.18',stroke:'#d6a58e','stroke-width':2},s);
 const detail=node('p','Sélectionner un axe pour consulter sa valeur.',radar);detail.setAttribute('aria-live','polite');
 d.axes.forEach((k,j)=>{if(!valid(d.current[k]))return;const [x,y]=pt(j,d.current[k]);const c=svg('circle',{cx:x,cy:y,r:5,fill:'#d6a58e',tabindex:0,role:'button','aria-label':k+' : '+fmt(d.current[k])+' sur 10'},s);const update=()=>detail.textContent=k+' : '+fmt(d.current[k])+' / 10';c.addEventListener('focus',update);c.addEventListener('mouseenter',update);c.addEventListener('click',update);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();update();}});const t=svg('title',{},c);t.textContent=k+' : '+fmt(d.current[k]);});
 node('small',d.axes.map(k=>k+' : '+fmt(d.current[k])).join(' · '),radar);
}
function timeline(title,rows,eras,key){
 const eraOnly=!rows.length&&eras.length>0;
 if(eraOnly){rows=eras.map((r,j)=>({...r,year:j,carried:[]}));eras=[];}
 const label=r=>eraOnly?r.era:(r.dateStatus==='probable'?'≈':'')+String(r.year);
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r.values)))];
 if(!keys.length&&!eras.length)return;
 const p=panel(title,key);
 if(keys.length){
 const sel=node('select',null,p);sel.setAttribute('aria-label','Séries affichées');const all=node('option','Toutes les séries',sel);all.value='';for(const k of keys){const o=node('option',k,sel);o.value=k;}
 const canvas=node('div',null,p);
 const draw=()=>{canvas.replaceChildren();const active=sel.value?[sel.value]:keys;const s=makeSvg(canvas,title,'0 0 650 280'),left=42,right=628,top=15,bottom=235;
 const first=rows[0].year,last=rows.at(-1).year;const X=y=>first===last?(left+right)/2:d.inlineVisuals?left+rows.findIndex(r=>r.year===y)/(rows.length-1)*(right-left):left+(y-first)/(last-first)*(right-left);const Y=v=>bottom-v/10*(bottom-top);
 for(let v=0;v<=10;v+=2){svg('line',{x1:left,y1:Y(v),x2:right,y2:Y(v),stroke:'#514d50'},s);text(s,left-8,Y(v)+4,String(v),{'text-anchor':'end'});}
 const step=Math.max(1,Math.ceil(rows.length/10));rows.forEach((r,j)=>{if(j%step===0||j===rows.length-1)text(s,X(r.year),bottom+18,label(r),{'text-anchor':'middle'});});
 for(const k of active){const color=palette[keys.indexOf(k)%palette.length];let prev=null;for(const r of rows){const v=r.values[k];if(!valid(v)){prev=null;continue;}const x=X(r.year),y=Y(v),carried=r.carried.includes(k);if(prev)svg('line',{x1:prev.x,y1:prev.y,x2:x,y2:y,stroke:color,'stroke-width':2.2,...(carried?{'stroke-dasharray':'5 4'}:{})},s);const c=svg('circle',{cx:x,cy:y,r:3.5,fill:carried?'#292a2e':color,stroke:color},s);const t=svg('title',{},c);t.textContent=k+' · '+(eraOnly?'ère '+r.era+(Number.isInteger(r.historicalYear)?' (an '+r.historicalYear+(r.dateStatus==='probable'?', probable':'')+')':''):'an '+r.year)+' : '+fmt(v)+(carried?' (reportée)':'');prev={x,y};}}
 const legend=node('div',null,canvas);legend.className='legend';for(const k of active){const l=node('span',k,legend);l.style.setProperty('--series',palette[keys.indexOf(k)%palette.length]);}
 const details=node('details',null,canvas);node('summary','Données numériques',details);const wrap=node('div',null,details);wrap.className='table-wrap';const table=node('table',null,wrap),head=node('tr',null,node('thead',null,table));node('th',eraOnly?'Ère':'An',head);for(const k of active)node('th',k,head);const body=node('tbody',null,table);for(const r of rows){const tr=node('tr',null,body);node('td',label(r)+(eraOnly&&Number.isInteger(r.historicalYear)?' · an '+r.historicalYear+(r.dateStatus==='probable'?' (probable)':''):''),tr);for(const k of active)node('td',fmt(r.values[k])+(r.carried.includes(k)?' *':''),tr);}
 };sel.addEventListener('change',draw);draw();node('small',eraOnly?'Estimations interprétatives sur 10 · Ères successives, non proportionnelles au temps.':d.inlineVisuals?'Estimations interprétatives sur 10 · Années observées (≈ : année probable).':'Point creux et segment discontinu : valeur reportée. * : convention graphique, non observation narrative.',p);
 }
 if(eras.length){node('h4','Ères et phases complémentaires',p);const l=node('ul',null,p);for(const e of eras)node('li',e.era+(Number.isInteger(e.historicalYear)?' · an '+e.historicalYear+(e.dateStatus==='probable'?' (probable)':''):'')+' : '+Object.entries(e.values).map(([k,v])=>k+' '+fmt(v)).join(' · '),l);}
}
const pick=(rows,keys)=>rows.map(r=>({...r,values:Object.fromEntries(keys.filter(k=>k in r.values).map(k=>[k,r.values[k]]))}));
if(d.inlineVisuals){
 if(d.early?.length)timeline('Évolution des convictions',d.early,[],'early');
 for(const [key,c] of Object.entries(d.customCharts||{})){if(/^[a-z-]+$/.test(key)&&Array.isArray(c.rows))timeline(c.title||key,c.rows.filter(r=>Number.isInteger(r.year)).map(r=>({...r,carried:[]})),c.rows.filter(r=>!Number.isInteger(r.year)),key);}
 timeline('Évolution psychologique',d.psychologyObserved,d.eras.psychology,'psychology');
 timeline('Valeurs fondamentales',pick(d.ideologyObserved,d.axes.slice(0,4)),pick(d.eras.ideology,d.axes.slice(0,4)),'ideology-values');
 timeline('Méthodes et ambitions',pick(d.ideologyObserved,d.axes.slice(4)),pick(d.eras.ideology,d.axes.slice(4)),'ideology-methods');
 if(document.querySelector('[data-viz="relations"]'))timeline('Évolution des relations',d.relations.filter(r=>!r.carried?.length),d.eras.relations,'relations');
}else{
 timeline('Évolution idéologique',d.ideology,d.eras.ideology,'ideology');
 timeline('Évolution psychologique',d.psychology,d.eras.psychology,'psychology');
 timeline('Évolution des relations',d.relations,d.eras.relations,'relations');
}
})();
