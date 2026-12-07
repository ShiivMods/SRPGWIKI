export const key=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const slug=s=>key(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',eacute:'é',egrave:'è',ecirc:'ê',agrave:'à',acirc:'â',icirc:'î',ocirc:'ô',ucirc:'û',ccedil:'ç',rsquo:'’',ndash:'–',mdash:'—',hellip:'…'};
export function decode(s){return String(s??'').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(m,k)=>{if(k[0]!=='#')return entities[k.toLowerCase()]??m;const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';});}
const plain=s=>clean(decode(String(s).replace(/<[^>]*>/g,' ')));
const attr=(s,n)=>decode(s.match(new RegExp('\\b'+n+'\\s*=\\s*(["\\\'])([\\s\\S]*?)\\1','i'))?.[2]??'');
const profileId=s=>String(s??'').match(/\/profil(?:\/|-)(\d+)(?:\/|$)/)?.[1]??null;
export function sourceURL(s,message){
 const m=String(s??'').match(/^(?:https?:\/\/shinobi-rpg\.ovh)?(\/\d+\/p\d+\/[a-z0-9-]+\.html)(?:[?#][^\s]*)?$/i);
 return m?'https://shinobi-rpg.ovh'+m[1]+(/^\d+$/.test(String(message))?'#Msg'+message:''):null;
}
export function techniquesInMessage(html){
 const blocks=[...String(html).matchAll(/<fieldset\b[^>]*\bclass=["'][^"']*\bleMessage\b[^"']*["'][^>]*>[\s\S]*?<\/fieldset>/gi)];
 if(blocks.length!==1)return [];
 const body=blocks[0][0],j=body.match(/<div\b[^>]*class=["'][^"']*\bJutsuUsed\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/i);
 if(!j)return [];
 const results=[];
 for(const m of j[1].matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/gi)){
  const id=m[1].match(/\.technique-(\d+)\b/)?.[1],parts=attr(m[1],'title').split(/\r\n|\r|\n/).map(clean).filter(Boolean);
  if(!id||parts.length!==2||!parts[0].includes(','))continue;
  const pos=parts[0].indexOf(','),category=clean(parts[0].slice(0,pos)),name=clean(parts[0].slice(pos+1));
  if(!category||!name||!parts[1])continue;
  const detail=body.match(new RegExp('<div\\b[^>]*class=["\\\'][^"\\\']*\\btechnique-'+id+'\\b[^"\\\']*["\\\']*[^>]*>([\\s\\S]*?)(?=<div\\b[^>]*class=["\\\'][^"\\\']*\\btechnique-\\d+\\b|$)','i'))?.[1]??'';
  const description=plain(detail.match(/<div\b[^>]*class=["']text["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]??'');
  results.push({id,category,name,rank:parts[1],description});
 }
 return results;
}
export function collectArchives(archives){
 const observations=new Map(),unresolved=new Map(),resolved=new Set();
 function record(author,pid,id,html,url,year,listed){
  id=String(id??'').replace(/^msg/i,'');
  if(!author||!/^\d+$/.test(id))return;
  const embedded=String(html??'').match(/<fieldset\b[^>]*\bid=["']msg(\d+)["']/i)?.[1];
  const source=sourceURL(String(html??'').match(/<input\b[^>]*\bid=["']urlMessage\d+["'][^>]*\bvalue=["']([^"']+)["']/i)?.[1]??url,id);
  if(!source)return;
  const actor={name:clean(author),profileId:pid?String(pid):null};
  const items=embedded===id?techniquesInMessage(html):[];
  if(!items.length&&Array.isArray(listed)&&listed.length&&!resolved.has(id))unresolved.set(id,{actor,message:id,url:source,reason:'Export textuel fusionné : vérifier le RP original'});
  for(const t of items){
   const evidence={kind:'usage-rp',actor,message:id,url:source,year:Number.isInteger(year)?year:null,technique:t};
   const k=id+':'+t.id,old=observations.get(k);
   if(old&&((old.actor.profileId&&actor.profileId&&old.actor.profileId!==actor.profileId)||(!old.actor.profileId&&!actor.profileId&&key(old.actor.name)!==key(actor.name))))throw Error('Attribution contradictoire du message '+id);
   if(!old)observations.set(k,evidence);
   else observations.set(k,{...old,actor:old.actor.profileId?old.actor:actor,year:old.year??evidence.year,technique:old.technique.description?old.technique:t});
   resolved.add(id);unresolved.delete(id);
  }
 }
 function scan(node,context={}){
  if(!node||typeof node!=='object')return;
  if(Array.isArray(node)){for(const n of node)scan(n,context);return;}
  const url=[node.url,node.path,node.topicUrl,context.url].find(x=>sourceURL(x))??null;
  const year=Number.isInteger(node.year)?node.year:context.year;
  const author=typeof node.author==='string'?node.author:null;
  if(author&&(node.id!==undefined||node.messageId!==undefined)){
   const raw=[node.rawHtml,node.html].find(x=>typeof x==='string'&&/<fieldset\b[^>]*\bleMessage\b/i.test(x)&&!x.includes('unMessageComplet'))??'';
   record(author,node.profileId??profileId(node.profile),node.id??node.messageId,raw,url,year,node.techniques);
  }
  for(const raw of Object.values(node)){
   if(typeof raw!=='string'||!raw.includes('unMessageComplet'))continue;
   const pageYear=raw.match(/Année\s+(-?\d+)\s*\|/i)?.[1];
   const starts=[...raw.matchAll(/<div\b[^>]*class=["'][^"']*\bunMessageComplet\b[^"']*["'][^>]*>/gi)];
   for(let i=0;i<starts.length;i++){
    const block=raw.slice(starts[i].index,starts[i+1]?.index??raw.length);
    const a=block.match(/<a\b[^>]*\bid=["']pseudo["'][^>]*>([\s\S]*?)<\/a>/i);
    const f=block.match(/<fieldset\b[^>]*\bid=["']msg(\d+)["'][^>]*>[\s\S]*?<\/fieldset>/i);
    if(!a||!f)continue;
    const pid=profileId(attr(a[0],'href'));if(!pid)continue;
    record(plain(a[1]),pid,f[1],f[0],url,pageYear!==undefined?Number(pageYear):year,null);
   }
  }
  for(const v of Object.values(node))if(v&&typeof v==='object')scan(v,{url,year});
 }
 for(const archive of archives)scan(archive);
 return {version:1,observations:[...observations.values()],review:[...unresolved.values()]};
}
const baseAffinities=['doton','futon','katon','raiton','suiton'];
const rareAffinities=['yoton','hyoton','mokuton','ranton','jiton','bakuton','shakuton','futton','kinton','onkyoton','hikariton','sumiton','kamiton','garasuton','koton','deiton','shigaisenton','meiton','kijiton'];
// Named, distinct weapons attested in the existing corpus; no generic equipment or skill promotion.
export const namedWeaponIds=new Set(['708','724','837','901','950','994','1541','1791']);
export const weaponCategory='Armes légendaires / uniques';
export function classifyTechnique(t,clans=[]){
 if(key(t.category)==='kenjutsu'&&namedWeaponIds.has(String(t.id)))return {category:weaponCategory,group:'Armes légendaires et uniques',variant:null,clan:null};
 const raw=key(t.category).replace(/[-_]+/g,' ').replace(/\s+/g,' '),name=key(t.name).replace(/[-_]+/g,' ');
 const variant=raw==='katon hito'?'Hito':raw==='katon shiro'||/^\[u\]\s*katon shiro$|^katon shiro$/.test(name)?'Shiro':raw==='katon'?'Classique':null;
 const category=variant?'Katon':raw==='bandelettes miwaku'?'Miwaku':t.category;
 return {category,group:groupFor(category,clans),variant,clan:key(category)==='mokuton'?'Kirishitan':null};
}
export function rankOrder(rank){
 const v=key(rank);const m=v.match(/^(?:rang\s+)?([dcbas])$/);return m?'dcbas'.indexOf(m[1]):v==='kinjutsu'?5:6;
}
export function groupFor(category,clans=[]){
 const k=key(category).replace(/[-_]+/g,' ').replace(/\s+/g,' ');
 if(baseAffinities.includes(k)||['katon hito','katon shiro'].includes(k))return 'Affinités de base';
 if(rareAffinities.includes(k))return 'Affinités rares ou héréditaires';
 if(['armes legendaires / uniques','armes legendaires et uniques'].includes(k))return 'Armes légendaires et uniques';
 if(['taijutsu','kenjutsu','kyujutsu'].includes(k))return 'Techniques martiales';
 if(k==='dojutsu'||['abura','gaikotsu','hattori','kaguya','kirishitan','kitto','chikara','miwaku','rihatsu','minashigo','kuromoku','bandelettes miwaku','kenketsu','mitsuna','tama','shinayaka'].includes(k)||clans.some(x=>key(x)===k))return 'Capacités héréditaires';
 if(['genjutsu','senseur','talent','talents','ninjutsu','iryojutsu','irou jutsu','fuinjutsu','kuchiyose','kugutsu','specialisation'].includes(k))return 'Techniques spécialisées';
 return 'Autres catégories';
}
export function validateEvidence(rows){
 if(!Array.isArray(rows))throw Error('Observations attendues');
 const seen=new Set(),out=[];
 for(const e of rows){
  const t=e.technique;
  if(!['usage-rp','usage-texte','connaissance'].includes(e.kind)||!e.actor?.name?.trim()||!t?.name?.trim()||!t?.category?.trim()||!/^\d+$/.test(String(e.message))||!sourceURL(e.url,e.message))throw Error('Preuve RP incomplète');
  if(e.kind==='usage-rp'&&!/^\d+$/.test(String(t.id)))throw Error('Identifiant officiel manquant');
  if(e.kind!=='usage-rp'&&(!e.note?.trim()||e.reviewed!==true))throw Error('Preuve textuelle non vérifiée');
  if(t.id!=null&&!/^\d+$/.test(String(t.id)))throw Error('Identifiant invalide');
  if(e.actor.profileId!=null&&!/^\d+$/.test(String(e.actor.profileId)))throw Error('Profil invalide');
  const id=t.id?String(t.id):'texte-'+slug(t.category)+'-'+slug(t.name),a=e.actor.profileId?String(e.actor.profileId):key(e.actor.name),k=[a,e.message,id,e.kind].join('|');
  if(seen.has(k))continue;seen.add(k);
  out.push({...e,message:String(e.message),url:sourceURL(e.url,e.message),technique:{...t,id}});
 }
 return out;
}
export function associatedUsers(rows){
 const idsByName=new Map();
 for(const e of rows)if(e.actor.profileId){const n=key(e.actor.name);if(!idsByName.has(n))idsByName.set(n,new Set());idsByName.get(n).add(String(e.actor.profileId));}
 const actors=new Map();
 for(const e of rows){
  const n=key(e.actor.name),ids=idsByName.get(n),id=e.actor.profileId??(ids?.size===1?[...ids][0]:null),k=id?'id:'+id:'name:'+n;
  if(!actors.has(k))actors.set(k,{actor:{name:e.actor.name,profileId:id},messages:new Map(),knowledge:new Map()});
  const a=actors.get(k),dest=e.kind==='connaissance'?a.knowledge:a.messages,old=dest.get(String(e.message));
  if(!old||e.kind==='usage-rp')dest.set(String(e.message),e);
 }
 return [...actors.values()].map(a=>({actor:a.actor,count:a.messages.size,uses:[...a.messages.values()],knowledge:[...a.knowledge.values()]})).sort((a,b)=>b.count-a.count||a.actor.name.localeCompare(b.actor.name,'fr'));
}
