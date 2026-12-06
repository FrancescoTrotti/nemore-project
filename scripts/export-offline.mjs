import {rmSync,mkdirSync,cpSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve,relative,dirname} from 'node:path';
const root=resolve(import.meta.dirname,'..'),src=join(root,'preview'),dest=join(root,'preview-offline');
rmSync(dest,{force:true,recursive:true});cpSync(src,dest,{recursive:true});
function walk(dir){for(const d of readdirSync(dir,{withFileTypes:true})){const p=join(dir,d.name);if(d.isDirectory())walk(p);else if(d.name.endsWith('.html')){
  const prefix=relative(dirname(p),dest).split('\\').join('/') || '.';
  const rootPath=prefix==='.'?'./':prefix+'/';
  let h=readFileSync(p,'utf8');
  // Replace site-root links and static resources with relative links for opening index.html directly after extraction.
  h=h.replace(/((?:href|src)=")\/([^"#?]+)([^"]*)(")/g,(_,start,path,suffix,end)=>start+rootPath+path+suffix+end);
  h=h.replace(/((?:href|src)=")\/#([^\"]+)(")/g,(_,start,hash,end)=>start+rootPath+'#'+hash+end);
  writeFileSync(p,h);
}}}
walk(dest);console.log('Created offline multipage preview at:',dest);
