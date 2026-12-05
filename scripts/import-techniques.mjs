import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {collectArchives,validateEvidence} from './techniques-core.mjs';
if(process.env.VERCEL||process.env.CI)throw Error('Import local uniquement.');
const root=fileURLToPath(new URL('../',import.meta.url)),dir=path.join(root,'.local-techniques'),inputs=path.join(dir,'archives');
await fs.mkdir(inputs,{recursive:true});
const files=process.argv.slice(2);
if(!files.length)for(const e of await fs.readdir(inputs,{withFileTypes:true}))if(e.isFile()&&/\.(json|html?)$/i.test(e.name))files.push(path.join(inputs,e.name));
if(!files.length)throw Error('Placer les exports JSON ou HTML dans .local-techniques/archives/ ou fournir les chemins en arguments.');
const archives=[];
for(const f of files){const raw=await fs.readFile(f,'utf8');archives.push(/\.json$/i.test(f)?JSON.parse(raw):{rawHtml:raw});}
const data=collectArchives(archives);validateEvidence(data.observations);
await fs.writeFile(path.join(dir,'observations.json'),JSON.stringify(data,null,2)+'\n');
console.log(data.observations.length+' preuves RP distinctes ; '+data.review.length+' messages à contrôler (exports fusionnés). Aucun accès réseau.');
