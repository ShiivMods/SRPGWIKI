// Reject empty sections and duplicate sibling headings before generating pages.
export function validateEditorialStructure(source,label='Analyse'){
 const lines=source.replace(/\r\n?/g,'\n').split('\n'),stack=[],seen=new Set(),errors=[];
 let fence=null;
 const finish=()=>{const section=stack.pop();if(!section.hasContent)errors.push('section vide « '+section.title+' » (ligne '+section.line+')');};
 for(let i=0;i<lines.length;i++){
  const line=lines[i],mark=line.match(/^\s{0,3}(`{3,}|~{3,})/);
  if(mark){if(!fence){fence=mark[1];for(const s of stack)s.hasContent=true;}else if(mark[1][0]===fence[0]&&mark[1].length>=fence.length)fence=null;continue;}
  if(fence)continue;
  const heading=line.match(/^(#{1,6})\s+(.+?)\s*$/);
  if(heading){
   const level=heading[1].length,title=heading[2].replace(/\s+#+\s*$/,'').trim();
   while(stack.length&&stack.at(-1).level>=level)finish();
   const key=JSON.stringify([stack.at(-1)?.line??0,level,title.normalize('NFC').toLocaleLowerCase('fr').replace(/\s+/g,' ')]);
   if(seen.has(key))errors.push('titre dupliqué « '+title+' » (ligne '+(i+1)+')');
   seen.add(key);stack.push({level,title,line:i+1,hasContent:false});
  }else if(line.trim()&&!/^\s*(?:---+|\*\*\*+)\s*$/.test(line)){for(const s of stack)s.hasContent=true;}
 }
 while(stack.length)finish();
 if(errors.length)throw Error(label+' : '+errors.join(' ; '));
}
