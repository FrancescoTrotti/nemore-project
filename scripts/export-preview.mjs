import { mkdirSync, cpSync, writeFileSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { renderHome, renderNewsIndex, renderArticle, getNews, renderPeople, renderPublications, renderOutputs, renderResearch, renderResearchLanding, renderProject, getResearch } from '../src/lib/render.mjs';

const root = resolve(import.meta.dirname, '..');
const preview = join(root, 'preview');
rmSync(preview, {recursive:true, force:true});
mkdirSync(preview, {recursive:true});
cpSync(join(root,'public'), preview, {recursive:true});

// SVG icons have already been embedded by the shared site renderer.
function offline(html) {
  // file:// navigation requires a literal file, not a directory URL.
  // Leave normal images/CSS/JS and external destinations untouched.
  html=html.replace(/href="((?:\.\.?\/)+[^"#?]*\/)(#[^"\s]*)?"/g,
      (m,path,hash='') => `href="${path}index.html${hash}"`);
  html=html.replace(/href="((?:\.\.?\/)+)(#[^"\s]*)"/g,
      (m,path,hash) => `href="${path}index.html${hash}"`);
  return html;
}

const relativeBase=(depth) => depth === 0 ? './' : '../'.repeat(depth);
function output(path,html) {
  const dest = join(preview,path);
  mkdirSync(dest,{recursive:true});
  writeFileSync(join(dest,'index.html'), offline(html));
}
output('',renderHome(relativeBase(0)));
output('project',renderProject(relativeBase(1)));
output('research',renderResearchLanding(relativeBase(1)));
output('people',renderPeople(relativeBase(1)));
output('publications',renderPublications(relativeBase(1)));
output('outputs',renderOutputs(relativeBase(1)));
for (const pillar of getResearch()) output(join('research',pillar.slug),renderResearch(pillar.slug,relativeBase(2)));
output('news',renderNewsIndex(relativeBase(1)));
for (const n of getNews()) output(join('news',n.slug),renderArticle(n.slug,relativeBase(2)));
console.log('Offline site ready:', readdirSync(join(preview,'research')).length - 1, 'pillar pages,', getNews().length, 'news articles.');
