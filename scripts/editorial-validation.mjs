// Public analyses must contain narrative prose, not editorial placeholders.
export const legacyEditorialIds=new Set(["chikara-heiwa","chikara-manjiro","chikara-shirona","chikara-sora","gaikotsu-bakura","gaikotsu-mai","hattori-masashi","hidetakadan-borodari","kaguya-emi","kirishitan-fumika","kitto-eiko","kitto-jiken","kitto-kyoko","kitto-nami","miwaku-kazuko","miwaku-kohana","red-monkey","sekken-kano","uzumaki-miyuka"]);
const forbiddenTitle=/^(?:techniques?|méthodologie(?: éditoriale)?|vérification du corpus|notes? (?:techniques?|méthodologiques?|de datation)|contrôle du corpus|audit du corpus|couverture du corpus)$/iu;
const internalNote=/\b(?:métadonnées|JSON|HRP|âges? FB|profil fourni|fiche fournie|lors de la relecture|dans cet export|du corpus de ce compte|graphiques annuels|index officiel)\b/iu;
const dateOnly=s=>/^(?:(?:vers|environ|avant|après|autour de)\s+)?(?:(?:l['’]an|les ans|an(?:s|née|nées)?)\s+)?[-−+]?\d+(?:\s*(?:à|et|–|—|\/)\s*(?:(?:l['’]an|an)\s+)?[-−+]?\d+)?(?:\s*(?:\(estimation\)|environ))?[.!]?\s*$/iu.test(s.trim());
const prose=line=>line.trim()&&!/^\s*(?:---+|\*\*\*+|\[\[viz:[a-z-]+\]\])\s*$/.test(line);
export function validateEditorialStructure(source,label='Analyse',{legacy=false}={}){
 const lines=source.replace(/\r\n?/g,'\n').split('\n'),stack=[],seen=new Set(),errors=[];
 let fence=null,biography=false;
 const finish=()=>{
  const section=stack.pop(),own=section.direct.join(' ').trim();
  if(!section.hasContent)errors.push('section vide « '+section.title+' » (ligne '+section.line+')');
  if(section.biography&&section.level===3){
   if(own&&dateOnly(own))errors.push('ère réduite à une date « '+section.title+' » (ligne '+section.line+')');
   else if(!legacy&&!own)errors.push('ère sans introduction narrative « '+section.title+' » (ligne '+section.line+')');
  }
 };
 for(let i=0;i<lines.length;i++){
  const line=lines[i],mark=line.match(/^\s{0,3}(\x60{3,}|~{3,})/);
  if(mark){if(!fence){fence=mark[1];for(const s of stack)s.hasContent=true;}else if(mark[1][0]===fence[0]&&mark[1].length>=fence.length)fence=null;continue;}
  if(fence)continue;
  const heading=line.match(/^(#{1,6})\s+(.+?)\s*$/);
  if(heading){
   const level=heading[1].length,title=heading[2].replace(/\s+#+\s*$/,'').trim();
   while(stack.length&&stack.at(-1).level>=level)finish();
   if(level<=2)biography=title.toLocaleLowerCase('fr')==='biographie';
   if(forbiddenTitle.test(title))errors.push('rubrique éditoriale publique « '+title+' » (ligne '+(i+1)+')');
   const key=JSON.stringify([stack.at(-1)?.line??0,level,title.normalize('NFC').toLocaleLowerCase('fr').replace(/\s+/g,' ')]);
   if(seen.has(key))errors.push('titre dupliqué « '+title+' » (ligne '+(i+1)+')');
   seen.add(key);stack.push({level,title,line:i+1,hasContent:false,biography,direct:[]});
  }else if(line.trim()&&!/^\s*(?:---+|\*\*\*+)\s*$/.test(line)){
   for(const s of stack)s.hasContent=true;
   if(prose(line)&&stack.length)stack.at(-1).direct.push(line.trim());
   if(!legacy&&internalNote.test(line))errors.push('note éditoriale publique (ligne '+(i+1)+')');
  }
 }
 while(stack.length)finish();
 if(errors.length)throw Error(label+' : '+errors.join(' ; '));
}
export function validatePublicProfile(p,n){
 const entries=[p.affiliationNote,p.lifeStatus,p.role,...(n.eras??[]).flatMap(e=>[e.period,e.label,e.description])];
 for(const value of entries)if(typeof value==='string'&&(internalNote.test(value)||/\bFB\b|\bconfirmés? par l'auteur\b|\bfin de l'export\b/iu.test(value)))throw Error(p.name+' : annotation éditoriale dans les données publiques');
}
