import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHome, renderPeople, renderPublications, renderOutputs, renderResearch, renderResearchLanding, renderProject, getResearch, renderNewsIndex, renderArticle, getNews } from '../src/lib/render.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pub=resolve(root,'public');
let html=renderHome('/');
const css=readFileSync(resolve(pub,'css/main.css'),'utf8');
const assetData = (rel) => {
  let ext=extname(rel).toLowerCase();
  const type=ext==='.svg'?'image/svg+xml':ext==='.png'?'image/png':ext==='.webp'?'image/webp':'application/octet-stream';
  return 'data:'+type+';base64,'+readFileSync(resolve(pub,rel)).toString('base64');
};
const inlineCss=css.replace(/url\(['"]?\.\.\/images\/([^'"\)]+)['"]?\)/g,(_,path)=>`url("${assetData('images/'+path)}")`);
html=html.replace(/<link rel="stylesheet" href="\/css\/main.css"\s*\/>/,`<style>\n${inlineCss}\n</style>`);
html=html.replace(/<link rel="preload"[^>]*>/,'');
html=html.replace(/(<(?:img|link)\b[^>]*?)(?:src|href)="\/(images\/[^"#]+|favicon\.svg)"/g,(m,start,path)=>{
  const kind=m.slice(start.length).match(/^(src|href)=/)[1];
  return `${start}${kind}="${assetData(path)}"`;
});
const symbols=readFileSync(resolve(pub,'images/icons.svg'),'utf8').replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
html=html.replace(/<use href="\/images\/icons\.svg#([^"\s]+)"\s*\/>/g, '<use href="#$1"/>');
html=html.replace('<body>',`<body><svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden;visibility:hidden" xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`);
const js=readFileSync(resolve(pub,'js/main.js'),'utf8');
html=html.replace('<script defer src="/js/main.js"></script>','');
html=html.replace('</body>',`<script>${js}</script></body>`);

// Bundle the secondary pages as inert templates so the single HTML preview is navigable offline.
const pages = new Map([
  ['/project/', renderProject('/')],
  ['/research/', renderResearchLanding('/')],
  ['/people/', renderPeople('/')],
  ['/publications/', renderPublications('/')],
  ['/outputs/', renderOutputs('/')],
  ['/news/', renderNewsIndex('/')],
  ...getResearch().map(r=>['/research/'+r.slug+'/',renderResearch(r.slug,'/')]),
  ...getNews().map(n=>['/news/'+n.slug+'/',renderArticle(n.slug,'/')])
]);
const templates = [...pages].map(([route,document])=>{
  const match=document.match(/<main\b[^>]*>[\s\S]*?<\/main>/i);
  if(!match)throw new Error('No main element in '+route);
  const inner=match[0]
    .replace(/src="\/(images\/[^\"]+)"/g,(_,path)=>`src="${assetData(path)}"`)
    .replace(/<use href="\/images\/icons\.svg#([^"\s]+)"\s*\/>/g,'<use href="#$1"/>');
  return `<template data-route="${route}">${inner}</template>`;
}).join('\n');
const router = `(() => {
  const homeMain=document.querySelector('main');
  const header=document.querySelector('.site-header');
  const templates=new Map([...document.querySelectorAll('template[data-route]')].map(t=>[t.dataset.route,t]));
  const navLinks=[...document.querySelectorAll('.nav a')];
  function go(route,anchor='') {
    const current=document.querySelector('main');
    if(route==='/' || !templates.has(route)){
      if(current!==homeMain)current.replaceWith(homeMain);
      document.body.dataset.page='home';
      header.classList.remove('scrolled');
      navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#home'));
      window.scrollTo({top:0,behavior:'instant'});
      if(anchor){const target=document.querySelector(anchor);if(target)target.scrollIntoView({behavior:'instant'});}
      return;
    }
    const main=templates.get(route).content.querySelector('main').cloneNode(true);
    main.id='main';current.replaceWith(main);
    document.body.dataset.page='interior';header.classList.add('scrolled');
    navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===route));
    window.scrollTo({top:0,behavior:'instant'});
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');if(!a)return;
    const href=a.getAttribute('href');if(!href)return;
    if(templates.has(href)){event.preventDefault();go(href);return;}
    if(href.startsWith('/#')){event.preventDefault();go('/',href.slice(1));return;}
    if(href.startsWith('#') && document.body.dataset.page==='interior'){event.preventDefault();go('/',href);return;}
  });
})();`;
html=html.replace('</body>',`${templates}<script>${router}</script></body>`);
const out=resolve(root,'../NEMORE_Website_V16_Interactive.html');
writeFileSync(out,html);
console.log(out,Math.round(Buffer.byteLength(html)/1024)+' kB');
