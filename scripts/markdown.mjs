import {slug} from './model.mjs';
export const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function markdown(source,characters=[],self=''){
  const toc=[], ids=new Set();
  // A homonymous local character or invocation may make an otherwise valid alias ambiguous.
  const blockedAliases=new Set((characters.find(p=>p.id===self)?.unlinkedAliases||[]).map(s=>s.toLocaleLowerCase('fr')));
  const names=characters.filter(p=>p.id!==self).flatMap(p=>[p.name,...p.aliases.filter(a=>!blockedAliases.has(a.toLocaleLowerCase('fr')))].map(name=>({name,id:p.id}))).filter(x=>x.name).sort((a,b)=>b.name.length-a.name.length);
  const quote=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=names.length?new RegExp('(?<![\\p{L}\\p{N}])('+names.map(x=>quote(x.name)).join('|')+')(?![\\p{L}\\p{N}])','giu'):null;
  const text=(s,link=true)=>{if(!link||!pattern)return esc(s);let out='',at=0;for(const m of s.matchAll(pattern)){out+=esc(s.slice(at,m.index));const target=names.find(x=>x.name.toLowerCase()===m[0].toLowerCase());out+=target?'<a href="/personnages/'+target.id+'/">'+esc(m[0])+'</a>':esc(m[0]);at=m.index+m[0].length;}return out+esc(s.slice(at));};
  function inline(s,link=true){
    const re=/(`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
    let out='',at=0;
    for(const m of s.matchAll(re)){
      out+=text(s.slice(at,m.index),link);const t=m[0];
      if(t[0]==='`')out+='<code>'+esc(t.slice(1,-1))+'</code>';
      else if(t[0]==='['){const pos=t.indexOf(']('),label=t.slice(1,pos),url=t.slice(pos+2,-1);out+=/^(https?:\/\/|\/personnages\/|#)/i.test(url)&&!url.startsWith('//')?'<a href="'+esc(url)+'">'+inline(label,false)+'</a>':text(t,link);}
      else if(t.startsWith('**'))out+='<strong>'+inline(t.slice(2,-2),link)+'</strong>';
      else out+='<em>'+inline(t.slice(1,-1),link)+'</em>';
      at=m.index+t.length;
    }return out+text(s.slice(at),link);
  }
  const lines=source.replace(/\r\n?/g,'\n').split('\n');let out='',i=0;
  const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
  const isTable=(a,b)=>a?.includes('|')&&b&&cells(b).every(x=>/^:?-{3,}:?$/.test(x));
  const start=(l,next)=>!l.trim()||/^\[\[viz:[a-z-]+\]\]$/.test(l)||/^#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|^>|^```|^---\s*$/.test(l)||isTable(l,next);
  while(i<lines.length){
    const l=lines[i];if(!l.trim()){i++;continue;}
    const viz=l.match(/^\[\[viz:([a-z-]+)\]\]$/);if(viz){out+='<div data-viz="'+viz[1]+'"></div>';i++;continue;}
    const h=l.match(/^(#{1,6})\s+(.+)$/);
    if(h){let id=slug(h[2])||'section',n=2;const base=id;while(ids.has(id))id=base+'-'+n++;ids.add(id);const level=Math.max(2,h[1].length);toc.push({id,label:h[2],level});out+='<h'+level+' id="'+id+'">'+inline(h[2])+'</h'+level+'>';i++;continue;}
    if(l.startsWith('```')){i++;const block=[];while(i<lines.length&&!lines[i].startsWith('```'))block.push(lines[i++]);i++;out+='<pre><code>'+esc(block.join('\n'))+'</code></pre>';continue;}
    if(/^---\s*$/.test(l)){out+='<hr>';i++;continue;}
    if(isTable(l,lines[i+1])){out+='<div class="table-wrap"><table><thead><tr>'+cells(l).map(x=>'<th>'+inline(x)+'</th>').join('')+'</tr></thead><tbody>';i+=2;while(i<lines.length&&lines[i].trim()&&lines[i].includes('|'))out+='<tr>'+cells(lines[i++]).map(x=>'<td>'+inline(x)+'</td>').join('')+'</tr>';out+='</tbody></table></div>';continue;}
    if(/^>/.test(l)){const b=[];while(i<lines.length&&/^>/.test(lines[i]))b.push(lines[i++].replace(/^> ?/,''));const m=b.join(' ').match(/^\[(FAIT|PERCEPTION|INTERPRÉTATION|HYPOTHÈSE|INCERTITUDE)\]\s*(.*)$/i);out+='<blockquote>'+(m?'<strong class="category">'+esc(m[1])+'</strong> '+inline(m[2]):inline(b.join(' ')))+'</blockquote>';continue;}
    const list=l.match(/^\s*([-*+]|\d+\.)\s+(.+)$/);
    if(list){const ordered=/\d/.test(list[1]),tag=ordered?'ol':'ul',re=ordered?/^\s*\d+\.\s+(.+)$/:/^\s*[-*+]\s+(.+)$/;out+='<'+tag+'>';while(i<lines.length&&re.test(lines[i]))out+='<li>'+inline(lines[i++].match(re)[1])+'</li>';out+='</'+tag+'>';continue;}
    const p=[l];i++;while(i<lines.length&&!start(lines[i],lines[i+1]))p.push(lines[i++]);out+='<p>'+inline(p.join(' '))+'</p>';
  }
  return {html:out,toc};
}
