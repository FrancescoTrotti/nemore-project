/** Generate a sitemap from the *actual* Astro output. No dependencies needed.
 * New research pages, news or NemoreSim pages are discovered automatically.
 * Uses the same SITE_URL/BASE_PATH variables as .github/workflows/deploy.yml.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = join(process.cwd(), 'dist');
if (!existsSync(dist)) throw new Error('dist/ is missing: run Astro build first');
const origin = (process.env.SITE_URL || 'https://francescotrotti.github.io').replace(/\/+$/, '') + '/';
const base = (process.env.BASE_PATH || '/').replace(/^\/+/, '').replace(/\/*$/, '/');
const siteRoot = new URL(base, origin);
const pages = [];

function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(filename);
      continue;
    }
    if (entry.name !== 'index.html') continue;
    const html = readFileSync(filename, 'utf8');
    if (/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex/i.test(html)) continue;
    const relativeDir = relative(dist, directory).split(sep).join('/');
    const path = relativeDir ? `${relativeDir}/` : '';
    pages.push(new URL(path, siteRoot).href);
  }
}
visit(dist);
if (pages.length === 0) throw new Error('No index.html pages found in dist/');
const escapeXml = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const urls = [...new Set(pages)].sort((a,b)=>a.localeCompare(b));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${escapeXml(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
writeFileSync(join(dist, 'sitemap.xml'), xml, 'utf8');
console.log(`Created dist/sitemap.xml with ${urls.length} canonical URLs under ${siteRoot.href}`);
