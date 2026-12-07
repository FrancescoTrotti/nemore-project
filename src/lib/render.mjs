import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, basename } from 'node:path';
const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const escape = (input) => String(input ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalizeBase = (base='/') => base.endsWith('/') ? base : base+'/';

// Canonical URLs and social metadata: generated from the deployed GitHub Pages
// origin plus the repository base path. The website's visual HTML is unchanged.
const publicUrl = (base, relativePath='') => {
  const origin = (process.env.SITE_URL || 'https://francescotrotti.github.io').replace(/\/+$/, '') + '/';
  const subfolder = normalizeBase(base).replace(/^\/+/, '');
  return new URL(String(relativePath).replace(/^\/+/, ''), new URL(subfolder, origin)).href;
};
const seoMeta = (base, {path='', title, desc, image='images/hero-nemore.webp', imageAlt='Conceptual environmental monitoring landscape with a small UAV', type='website'}) => {
  const pageUrl = publicUrl(base, path);
  const imageUrl = publicUrl(base, image);
  const metaText = escape(desc || 'NEMORE — Marie Skłodowska-Curie Postdoctoral Fellowship on aerial autonomy.');
  const metaTitle = escape(title);
  const alt = escape(imageAlt);
  return `<meta name="description" content="${metaText}" />
<link rel="canonical" href="${escape(pageUrl)}" />
<meta property="og:type" content="${escape(type)}" />
<meta property="og:site_name" content="NEMORE" />
<meta property="og:locale" content="en_US" />
<meta property="og:title" content="${metaTitle}" />
<meta property="og:description" content="${metaText}" />
<meta property="og:url" content="${escape(pageUrl)}" />
<meta property="og:image" content="${escape(imageUrl)}" />
<meta property="og:image:alt" content="${alt}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${metaTitle}" />
<meta name="twitter:description" content="${metaText}" />
<meta name="twitter:image" content="${escape(imageUrl)}" />`;
};

// Inline SVG icon symbols in every document. This avoids browser restrictions
// on external <use> resources for local file:// previews, and works over HTTPS.
const iconSprite = read('public/images/icons.svg').replace(
  /<svg\b[^>]*>/,
  '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">'
);
const inlineIcons = (html) => html
  .replace(/href="[^"\s]*images\/icons\.svg#([^"\s]+)"/g, 'href="#$1"')
  .replace(/<body\b[^>]*>/i, m => m + iconSprite);

const asset = (url,base) => {
  if(!url) return base+'images/news/project-launch.webp';
  if(/^(https?:)?\/\//.test(url)) return escape(url);
  return normalizeBase(base)+String(url).replace(/^\/+/, '');
};
const dateString = (date) => new Date(String(date).slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
export function getNews(){
  const path=resolve(root,'src/data/news');
  return readdirSync(path).filter(f=>f.endsWith('.json')).map(f=>{
    const item=JSON.parse(readFileSync(resolve(path,f),'utf8'));
    return {...item,slug:basename(f,'.json')};
  }).filter(n=>n.published !== false).sort((a,b)=>b.date.localeCompare(a.date));
}
export function getSite(){return JSON.parse(read('src/data/site.json'));}
const renderCard=(n,base)=>`<a class="news-card" href="${base}news/${encodeURIComponent(n.slug)}/" aria-label="Read: ${escape(n.title)}"><img loading="eager" decoding="async" src="${asset(n.cover,base)}" alt="${escape(n.cover_alt||n.title)}"/><div class="news-card-content"><span class="category">${escape(n.category || 'Update')}</span><h3>${escape(n.title)}</h3><p>${escape(n.excerpt)}</p><div class="news-date"><time datetime="${escape(n.date)}">${escape(dateString(n.date))}</time><span aria-hidden="true">→</span></div></div></a>`;
const replaceTokens=(template,dict)=>template.replace(/\{\{([A-Z_]+)\}\}/g,(m,key)=>Object.hasOwn(dict,key)?dict[key]:m);
export function renderHome(base='/'){
  base=normalizeBase(base);
  const site=getSite();
  const values={
    BASE:base,EYEBROW:escape(site.eyebrow),HERO_HEADING:escape(site.hero_heading),HERO_DESCRIPTION:escape(site.hero_description),
    SEO_META:seoMeta(base,{title:'NEMORE — Aerial Autonomy for Environmental Missions',desc:'NEMORE — Rethinking aerial autonomy for resilient environmental missions. Marie Skłodowska-Curie Postdoctoral Fellowship 2026–2029.'}),
    RESEARCH_HEADING:escape(site.research_heading),PROJECT_HEADING:escape(site.project_heading),PROJECT_DESCRIPTION:escape(site.project_description),
    APPLICATIONS_HEADING:escape(site.applications_heading),PROJECT_PERIOD:escape(site.project_period),GRANT_NUMBER:escape(site.grant_number),
    FUNDING_STATEMENT:escape(site.funding_statement), DISCLAIMER:escape(site.disclaimer),NEWS_CARDS:getNews().slice(0,2).map(n=>renderCard(n,base)).join('\n'),
    CONTACT_CTA:site.contact_email ? `<a class="small-link" href="mailto:${escape(site.contact_email)}">Get in touch <span aria-hidden="true">→</span></a>` : ''
  };
  const html=replaceTokens(read('src/templates/index.html'),values);
  if(html.includes('{{')) throw new Error('Unresolved HTML placeholder detected');
  return inlineIcons(html);
}
export function renderNewsIndex(base='/'){
 base=normalizeBase(base);const entries=getNews();
 return subpageShell(base,{path:'news/',title:'News & Events',desc:'NEMORE news, seminars and project milestones',section:'',body:`
 <section class="sub-hero"><div class="container"><a class="crumb" href="${base}outputs/">← Outputs &amp; Dissemination</a><p class="section-kicker">Updates</p><h1>News &amp; Events</h1><p class="sub-lede">Project milestones, scientific seminars and public engagement.</p></div></section>
 <section class="sub-content container"><div class="archive-grid">${entries.map(n=>renderCard(n,base)).join('')}</div></section>`});
}
export function renderArticle(slug,base='/'){
 base=normalizeBase(base);const entry=getNews().find(n=>n.slug===slug);if(!entry)throw new Error(`Unknown story ${slug}`);
 const paras=String(entry.body||'').split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${escape(p)}</p>`).join('');
 const facts=[['Time',entry.event_time],['Venue',entry.event_location],['Hosted by',entry.event_hosts]].filter(([label,value])=>Boolean(value));
 const eventDetails=facts.length?`<dl class="article-event-details">${facts.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`:'';
 const coverCaption=entry.cover_caption?`<p class="article-image-caption">${escape(entry.cover_caption)}</p>`:'';
 const officialLink=entry.external_url?`<p class="article-official-link"><a href="${escape(entry.external_url)}" target="_blank" rel="noopener noreferrer">${escape(entry.external_label||'Official event source')} <span aria-hidden="true">↗</span></a></p>`:'';
 const flyerLink=entry.flyer_url?`<p class="article-flyer-link"><a href="${asset(entry.flyer_url,base)}" target="_blank" rel="noopener noreferrer">View full-resolution event flyer <span aria-hidden="true">↗</span></a></p>`:'';
 return subpageShell(base,{path:`news/${encodeURIComponent(slug)}/`,title:entry.title,desc:entry.excerpt,image:entry.cover||'images/hero-nemore.webp',imageAlt:entry.cover_alt||entry.cover_caption||'NEMORE project illustration',type:'article',section:'',body:`
 <section class="sub-hero"><div class="container"><a class="crumb" href="${base}news/">← All news</a><p class="section-kicker">${escape(entry.category||'Update')}</p><h1>${escape(entry.title)}</h1><p class="sub-lede">${escape(entry.excerpt)}</p></div></section>
 <article class="container article"><time datetime="${escape(entry.date)}">${escape(dateString(entry.date))}</time>${eventDetails}<img class="${entry.cover_type==='poster'?'article-poster':'article-cover'}" src="${asset(entry.cover,base)}" alt="${escape(entry.cover_alt||entry.title)}"/>${coverCaption}${flyerLink}<div class="article-content">${paras}${officialLink}</div><a href="${base}news/" class="small-link">← All News &amp; Events</a></article>`});
}

// V3 subpages: people/institutions, publications/outputs, and pillar details.
export function getResearch() {
  const path = resolve(root, 'src/data/research');
  return readdirSync(path).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(resolve(path, f), 'utf8')));
}
const homeNav = (base,active='') => `<header class="site-header scrolled site-header--inner" id="site-header"><div class="nav-shell">
<a class="brand" href="${base}#home" aria-label="NEMORE homepage"><img class="brand-on-light" src="${base}images/logo-dark-text.svg" alt="NEMORE" width="180" height="44"/><img class="brand-on-dark" src="${base}images/logo-white-text.svg" alt="" aria-hidden="true" width="180" height="44"/><span class="brand-line"></span><span class="brand-tagline">Aerial Autonomy for<br/>Environmental Missions</span></a>
<nav class="nav" aria-label="Primary navigation">
<a href="${base}#home">Home</a><a href="${base}project/" ${active==='project'?'class="active"':''}>Project</a><a href="${base}research/" ${active==='research'?'class="active"':''}>Research</a><a href="${base}people/" ${active==='people'?'class="active"':''}>People &amp; Institutions</a><a href="${base}publications/" ${active==='publications'?'class="active"':''}>Publications</a><a href="${base}outputs/" ${active==='outputs'?'class="active"':''}>Output</a></nav>
<button type="button" class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><svg aria-hidden="true"><use href="${base}images/icons.svg#menu"/></svg></button>
</div><nav id="mobile-nav" class="mobile-menu" aria-label="Mobile navigation"><a href="${base}#home">Home</a><a href="${base}project/">Project</a><a href="${base}research/">Research</a><a href="${base}people/">People &amp; Institutions</a><a href="${base}publications/">Publications</a><a href="${base}outputs/">Output</a></nav></header>`;
const commonFooter = (base) => {
 const site=getSite();
 return `<footer class="footer"><svg class="footer-wave" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C140-5 220 48 370 21S610 11 740 22 975 47 1110 22s222-13 330 0V46H0Z" fill="#EAF1F7"/></svg><div class="container footer-grid"><div class="footer-brand"><a href="${base}#home"><img src="${base}images/logo-dark-text.svg" alt="NEMORE"/></a><span>Science for resilient environmental missions</span></div><div class="eu-funded"><img src="${base}images/eu-emblem.svg" alt="European Union emblem"/><strong>Funded by the<br/>European Union</strong></div><div class="funding-text">${escape(site.funding_statement)}</div><div class="footer-institutions" aria-label="Host institutions"><img class="footer-institution-logo footer-institution-ucsc" src="${base}images/footer-ucsc.png" alt="University of California, Santa Cruz" loading="lazy" width="190" height="51"/><img class="footer-institution-logo footer-institution-unibo" src="${base}images/footer-unibo.png" alt="Alma Mater Studiorum — Università di Bologna" loading="lazy" width="120" height="89"/></div></div><div class="container footer-links"><a href="${base}people/">People &amp; Institutions</a><a href="${base}publications/">Publications</a><a href="${base}outputs/">Output</a><a href="${base}news/">News &amp; Events</a></div><div class="container disclaimer"><p>${escape(site.disclaimer)}</p><p>© NEMORE · Conceptual aircraft imagery.</p></div></footer>`;
};
const subpageShell = (base, {title,desc='',section='',body,path='',image='images/hero-nemore.webp',imageAlt='Conceptual environmental monitoring landscape with a small UAV',type='website'}) => {
 base=normalizeBase(base);
 return inlineIcons(`<!doctype html><html lang="en" data-palette="mineral"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="theme-color" content="#272A2D"/>${seoMeta(base,{title:`${title} | NEMORE`,desc,path,image,imageAlt,type})}<title>${escape(title)} | NEMORE</title><link rel="icon" href="${base}favicon.svg"/><link rel="stylesheet" href="${base}css/main.css"/><script defer src="${base}js/main.js"></script></head><body data-page="interior"><a class="skip" href="#main">Skip to content</a>${homeNav(base,section)}<main id="main">${body}</main>${commonFooter(base)}</body></html>`);
};
export function renderPeople(base='/'){
 base=normalizeBase(base);const d=JSON.parse(read('src/data/people.json'));
 const supervisors=(d.scientific_supervisors||[]).map(p=>`<article class="supervisor-card"><div class="supervisor-avatar"><img loading="lazy" src="${base}${escape(p.photo)}" alt="Portrait of ${escape(p.name)}" /></div><div class="supervisor-info"><p class="detail-overline">${escape(p.role)}</p><h3>${escape(p.name)}</h3><p class="supervisor-affiliation">${escape(p.affiliation)}</p><p>${escape(p.expertise)}</p><a href="${escape(p.profile_url)}" target="_blank" rel="noopener noreferrer" class="supervisor-link">Institutional profile <span aria-hidden="true">↗</span></a></div></article>`).join('');
 const institution=(kind,name,label,description,logo,photo,fallback,source,credit)=>`<article class="institution-card"><div class="institution-photo ${kind}" aria-label="Campus image"><img loading="lazy" src="${base}${escape(photo)}" alt="${escape(kind==='ucsc'?'Aerial photograph of the UC Santa Cruz campus':'Photograph of the historic center of Bologna')}"/></div><div class="institution-body"><p class="institution-kicker">${escape(kind==='ucsc'?'Outgoing Host':'Return Host')}</p><div class="institution-identity"><div class="institution-logo ${kind}"><img loading="lazy" src="${escape(logo)}" alt="" onerror="this.style.display='none'"/><span>${escape(kind==='ucsc'?'UC SANTA CRUZ':'ALMA MATER STUDIORUM')}</span></div></div><h3>${escape(name)}</h3><p class="meta-line">${escape(label)}</p><p class="institution-department">${escape(kind==='ucsc'?d.outgoing_department:d.return_department)}</p><p>${escape(description)}</p></div></article>`;
 const institutions=institution('ucsc',d.outgoing_name,d.outgoing_label,d.outgoing_description,d.outgoing_logo,d.outgoing_photo,'host-ucsc-fallback.webp','https://commons.wikimedia.org/wiki/File:McHenry_Library_UCSC.jpg','Campus photo: Jay Miller / CC0')+institution('unibo',d.return_name,d.return_label,d.return_description,d.return_logo,d.return_photo,'host-bologna-fallback.svg','https://commons.wikimedia.org/wiki/File:Bologna_-_Palazzo_Poggi_3402.jpg','Campus photo: Phyrexian / CC BY-SA 4.0');
 return subpageShell(base,{path:'people/',title:d.eyebrow,desc:d.intro,section:'people',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}#home">← Back to homepage</a><p class="section-kicker">${escape(d.eyebrow)}</p><h1>${escape(d.title)}</h1><p class="sub-lede">${escape(d.intro)}</p></div></section>
<section class="sub-content container"><div class="sub-section-heading"><span>01 / Project fellow</span><h2>The researcher</h2></div>
<article class="person-feature"><div class="person-avatar"><img src="${base}${escape(d.fellow_photo)}" alt="Francesco Trotti at a research seminar" /></div><div><p class="detail-overline">${escape(d.fellow_role)}</p><h3>${escape(d.fellow_name)}</h3><p>${escape(d.fellow_bio)}</p><a href="${escape(d.fellow_profile_url)}" target="_blank" rel="noopener noreferrer" class="supervisor-link">Personal website <span aria-hidden="true">↗</span></a></div></article>
<div class="sub-section-heading"><span>02 / Scientific guidance</span><h2>${escape(d.supervisors_title)}</h2></div><p class="institution-lede">${escape(d.supervisors_intro)}</p><div class="supervisor-grid">${supervisors}</div>
<div class="sub-section-heading"><span>03 / Research journey</span><h2>Host Institutions</h2></div><div class="institution-grid">${institutions}</div>
<a class="sub-back" href="${base}#timeline">Explore the project timeline <span aria-hidden="true">→</span></a></section>`});
}
export function renderPublications(base='/'){
 base=normalizeBase(base);const d=JSON.parse(read('src/data/publications.json'));
 const categories=[
  ['01','Journal Publications',d.journal_note],
  ['02','Conference Papers',d.conference_note]
 ];
 const cards=categories.map(([n,title,description])=>`<article class="output-card publication-card"><div class="output-card-top"><span class="output-number">${n}</span><span class="output-pill">Forthcoming</span></div><div class="output-icon" aria-hidden="true">${n==='01'?'▤':'▥'}</div><h3>${escape(title)}</h3><p>${escape(description)}</p></article>`).join('');
 return subpageShell(base,{path:'publications/',title:d.eyebrow,desc:d.intro,section:'publications',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}#home">← Back to homepage</a><p class="section-kicker">${escape(d.eyebrow)}</p><h1>${escape(d.title)}</h1><p class="sub-lede">${escape(d.intro)}</p></div></section>
<section class="sub-content container"><div class="sub-section-heading"><span>Peer-reviewed research</span><h2>Journal &amp; conference publications</h2></div><div class="output-grid publications-grid">${cards}</div><p class="output-notice">${escape(d.availability_note)}</p><div class="output-crosslink"><p>Interested in seminars, project software or outreach activities?</p><a href="${base}outputs/" class="small-link">Explore project outputs <span aria-hidden="true">→</span></a></div></section>`});
}
export function renderOutputs(base='/'){
 base=normalizeBase(base);const d=JSON.parse(read('src/data/outputs.json'));
 const categories=[
  ['01','Presentations & Seminars',d.presentations_note],
  ['02','Software & Code',d.software_note],
  ['03','Datasets & Media',d.data_note],
  ['04','Outreach & Dissemination',d.outreach_note],
  ['05','News & Events',d.updates_note]
 ];
 const cards=categories.map(([n,title,description])=>`<article class="output-card"><div class="output-card-top"><span class="output-number">${n}</span><span class="output-pill">${n==='01'?'1 seminar':n==='05'?'2 updates':'Coming soon'}</span></div><div class="output-icon" aria-hidden="true">${['▣','⌘','◫','◎','▤'][+n-1]}</div><h3>${escape(title)}</h3><p>${escape(description)}</p>${n==='05'?`<a class="output-card-action" href="${base}news/">Browse updates <span aria-hidden="true">→</span></a>`:''}</article>`).join('');
 return subpageShell(base,{path:'outputs/',title:d.eyebrow,desc:d.intro,section:'outputs',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}#home">← Back to homepage</a><p class="section-kicker">${escape(d.eyebrow)}</p><h1>${escape(d.title)}</h1><p class="sub-lede">${escape(d.intro)}</p></div></section>
<section class="sub-content container"><div class="sub-section-heading"><span>Open knowledge &amp; engagement</span><h2>Explore project outputs</h2></div><div class="output-grid">${cards}</div><p class="output-notice">Research materials and public activities will be added progressively as they become available. No unreleased results are presented as completed.</p>
<div class="sub-section-heading"><span>First public activity</span><h2>Seminars &amp; Talks</h2></div><article class="talk-feature"><div class="talk-date">16<span>NOV<br/>2026</span></div><div><p class="detail-overline">${escape(d.talk_context)}</p><h3>${escape(d.talk_title)}</h3><p>${escape(d.talk_description)}</p><a class="small-link" href="${base}news/2026-11-16-ucsc-seminar/">Read seminar update <span aria-hidden="true">→</span></a></div></article>
<a class="sub-back" href="${base}news/">All News &amp; Events <span aria-hidden="true">→</span></a></section>`});
}

const nrNodes = [
  {id:'mission', x:50,y:46,w:235,h:88,label:['Mission &','environment'],sub:'objectives • wind',focus:'wind-adaptive-autonomy'},
  {id:'est',x:352,y:46,w:235,h:88,label:['Wind field','estimation'],sub:'estimated local flow',focus:'wind-adaptive-autonomy'},
  {id:'plan',x:655,y:46,w:268,h:88,label:['Wind-adaptive','mission planning'],sub:'references • mode requests',focus:'wind-adaptive-autonomy'},
  {id:'design',x:50,y:258,w:245,h:96,label:['Aircraft co-design','& dynamic model'],sub:'morphology • actuator limits',focus:'aircraft-co-design'},
  {id:'hybrid',x:390,y:248,w:250,h:96,label:['Hybrid supervisory','controller'],sub:'mode switching • tracking',focus:'hybrid-flight-control'},
  {id:'energy',x:732,y:248,w:245,h:96,label:['Energy manager','& regeneration'],sub:'power • regeneration modes',focus:'regenerative-propulsion'},
  {id:'allocation',x:390,y:456,w:250,h:96,label:['Dynamic control','allocation'],sub:'actuator commands',focus:'hybrid-flight-control'},
  {id:'plant',x:732,y:456,w:245,h:96,label:['Quad-tiltrotor','physical system'],sub:'motion • energy state',focus:'aircraft-co-design'},
  {id:'feedback',x:1000,y:258,w:155,h:96,label:['Sensing &','feedback'],sub:'state • energy',focus:'wind-adaptive-autonomy'}
];
const nrWires = [
  ['M285 90 H352','wind-adaptive-autonomy',false],
  ['M587 90 H655','wind-adaptive-autonomy',false],
  ['M789 134 V194 H515 V248','wind-adaptive-autonomy',false],
  ['M295 306 H390','aircraft-co-design',true],
  ['M515 344 V456','hybrid-flight-control',false],
  ['M732 305 H684 V500 H640','regenerative-propulsion',false],
  ['M640 505 H732','hybrid-flight-control',false],
  ['M977 501 H1077 V354','hybrid-flight-control',false],
  ['M1097 258 V176 H470 V134','wind-adaptive-autonomy',false],
  ['M1077 258 V211 H567 V248','hybrid-flight-control',false],
  ['M174 354 V600 H854 V552','aircraft-co-design',true],
  ['M855 456 V344','regenerative-propulsion',false]
];
function researchMap(base='/',active=''){
 const wires=nrWires.map(([d,focus,offline])=>`<path class="nr-wire ${offline?'is-offline':''} ${active===focus?'is-active':''}" d="${d}"/>`).join('');
 const nodeSvg=nrNodes.map(n=>`<a href="${base}research/${n.focus}/" aria-label="Open research: ${escape(n.label.join(' '))}"><g class="nr-map-block ${active===n.focus?'is-active':''}" transform="translate(${n.x},${n.y})"><rect width="${n.w}" height="${n.h}"/><text x="17" y="32" class="rn-title"><tspan>${escape(n.label[0])}</tspan><tspan x="17" dy="20">${escape(n.label[1])}</tspan></text><text x="17" y="${n.h-14}" class="rn-sub">${escape(n.sub)}</text></g></a>`).join('');
 return `<div class="nr-map-shell"><div class="nr-map-head"><h2>Integrated NEMORE research framework</h2><span class="nr-map-chip">${active?'FOCUSED VIEW · '+escape(active.replaceAll('-',' ')):'EXPLORE THE ARCHITECTURE'}</span></div><div class="nr-diagram-hint">Scroll horizontally to explore the complete diagram →</div><div class="nr-diagram-scroll"><svg class="research-map ${active?'rn-map-active':''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1190 630" role="img" aria-label="Conceptual NEMORE architecture: mission and wind, estimation, planning, design, supervisory control, energy management, control allocation, physical quad-tiltrotor, and state feedback"><defs><marker id="rnArrow" markerWidth="8" markerHeight="8" refX="6.7" refY="3" orient="auto"><path d="M0 0 L6.7 3 L0 6" fill="none" stroke="#9eb2c8" stroke-width="1.4"/></marker><marker id="rnArrowBlue" markerWidth="8" markerHeight="8" refX="6.7" refY="3" orient="auto"><path d="M0 0 L6.7 3 L0 6" fill="none" stroke="#697D8B" stroke-width="1.4"/></marker></defs><text x="51" y="19" fill="#5E6871" font-size="11" font-weight="800" letter-spacing="1.6">MISSION LEVEL · ONLINE</text><text x="51" y="222" fill="#5E6871" font-size="11" font-weight="800" letter-spacing="1.6">MODELLING / CONTROL / ENERGY</text><text x="390" y="430" fill="#5E6871" font-size="11" font-weight="800" letter-spacing="1.6">ACTUATION & FEEDBACK</text>${wires}${nodeSvg}</svg></div><div class="nr-legend"><span>Feedback / command signal</span><span>Design-time information</span><span>${active?'Highlighted pillar connections':'Highlighted connections on pillar pages'}</span></div><p class="nr-map-note">Conceptual research architecture, not a final controller implementation or a claim of demonstrated performance. Select any block to explore its research pillar.</p></div>`;
}
const nrOrder=['aircraft-co-design','hybrid-flight-control','regenerative-propulsion','wind-adaptive-autonomy'];
const nrTechnicals={
'aircraft-co-design':{
 heading:'Mission-driven morphology and physical feasibility',
 paragraph:'The design decision d encompasses the aircraft geometry, aerodynamic surfaces, actuator placement, tilting mechanisms and propulsion parameters. For candidate morphologies, NEMORE studies physically admissible phase-wise flight trajectories, including hover and cruise trim, continuous transitions, available control authority and energy limitations. The target is a mission-driven optimization informed by multi-fidelity physical models and feasibility evidence, without assuming a fixed external feedback law.',
 formula:'Constrained multimode co-design optimization over morphology and mission trajectories.',
 meaning:'d: fixed aircraft-design variables; x_k and u_k: phase-wise states and actuator inputs; sigma_k: operating mode. The feasible sets summarize trim, transitions, actuation/control authority and energy constraints. A feasible physical mission is not, by itself, a proof of stability for an externally selected feedback controller.',
 stages:['Model morphology and full physical dynamics','Test trim, transition and authority feasibility','Refine geometry using fidelity-aware evidence']},
'hybrid-flight-control':{
 heading:'Continuous flight dynamics and discrete operating modes',
 paragraph:'This pillar investigates supervisory switching between rotor-borne, transitional and wing-borne flight while respecting mode-dependent dynamics and allocation constraints. Hybrid control provides a mathematical language for mode transitions; constrained allocation translates desired forces and moments into commands for a redundant collection of rotors, tilt mechanisms and aerodynamic surfaces. Formal closed-loop guarantees are an objective of the research, not a completed outcome.',
 formula:'Illustrative hybrid flow, mode update and attainable control set.',
 meaning:'x denotes the continuous plant state, sigma the discrete flight mode, Gamma an illustrative supervisory update rule, and B_sigma U_sigma the attainable generalized-force set. The expression does not specify or certify a final controller.',
 stages:['Supervise mode-dependent flight','Generate continuous tracking commands','Allocate attainable actuator effort']},
'regenerative-propulsion':{
 heading:'Energy recovery coupled to physical flight constraints',
 paragraph:'Two of the independently tilting rotors are envisioned as potentially capable of propulsion or energy-harvesting operation. NEMORE studies an energy manager that coordinates these choices with flight dynamics, safety margins and control allocation. Since recovery may produce drag or reduce available thrust, the net balance must account for conversion losses, power limits and mission feasibility before any endurance benefit can be established.',
 formula:'Illustrative battery-energy balance with conditional regeneration.',
 meaning:'E_b is stored electrical energy; P_harv is recoverable input power in physically admissible regenerative operation; P_prop and P_aux are propulsion and auxiliary loads. eta_rec captures conversion efficiency. The equation is not a measured benefit.',
 stages:['Determine feasible recovery conditions','Coordinate energy and control allocation','Evaluate net energy over a mission']},
'wind-adaptive-autonomy':{
 heading:'Environmental estimation as input to predictive autonomy',
 paragraph:'A wind-estimation layer informs adaptive reference generation and mission planning, allowing candidate routes or operating modes to be assessed against the estimated local flow field. The research investigates how anticipated wind and thermal currents can affect energy expenditure, tracking and mission coverage, while retaining constraints associated with aircraft dynamics and uncertainty.',
 formula:'Illustrative wind estimation and mission-reference optimization.',
 meaning:'E denotes an online estimator, w_hat the estimated wind, r a mission/reference choice, and R_feas its feasible set. The optimization is a research template, not a deployed wind-adaptive planner.',
 stages:['Estimate local wind and thermal currents','Optimize feasible mission references','Feed decisions to the hybrid flight architecture']}
};
const nrCard=(d,base,active='')=>`<a href="${base}research/${d.slug}/" class="nr-pillar ${d.slug===active?'is-active':''}" ${d.slug===active?'aria-current="page"':''}><span class="nr-pillar-number">PILLAR 0${nrOrder.indexOf(d.slug)+1}</span><h3>${escape(d.title)}</h3><p>${escape(d.summary)}</p><span class="nr-arrow" aria-hidden="true">↗</span></a>`;
export function renderProject(base='/'){
 base=normalizeBase(base);
 return subpageShell(base,{path:'project/',image:'images/project-airframe-study.webp',imageAlt:'Illustrative quad-tiltrotor aircraft design study',title:'The Project',desc:'Scientific motivation, proposed architecture and environmental missions of NEMORE.',section:'project',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}#home">← Back to homepage</a><p class="section-kicker">The Project</p><h1>Why NEMORE?</h1><p class="sub-lede">A research vision for aircraft that unite flight versatility, energy awareness and resilience in environmental missions.</p></div></section>
<section class="container story-intro"><p class="story-kicker">The challenge</p><h2>Aerial missions demand more than flight endurance.</h2><p>Environmental monitoring and disaster response can require extended flight, controlled hovering, efficient forward travel and reliable operation in changing atmospheric conditions. The problem is not only to fly longer: it is to combine versatility, efficiency and predictable behavior in one autonomous platform.</p></section>
<section class="story-motives"><div class="container"><p class="story-kicker">Where existing approaches are constrained</p><div class="story-grid"><article class="story-tile"><span class="tile-number">01 / ROTORCRAFT</span><h3>Hovering comes at a cost</h3><p>Conventional multi-rotors offer agility and vertical flight but are often restricted by energy demand and endurance.</p></article><article class="story-tile"><span class="tile-number">02 / FIXED-WING</span><h3>Efficient, less versatile</h3><p>Fixed-wing aircraft can travel efficiently, but cannot generally provide the hovering capability required by some monitoring tasks.</p></article><article class="story-tile"><span class="tile-number">03 / TRANSITIONAL AIRCRAFT</span><h3>Complex operating regimes</h3><p>Tiltrotor concepts bridge both modes, yet actuator coordination and robust transition control introduce demanding challenges.</p></article></div></div></section>
<section class="story-strategy"><div class="container story-split"><div class="story-text"><p class="story-kicker">The NEMORE concept</p><h2>A different relationship between aircraft, control and energy.</h2><p>NEMORE proposes a quad-tiltrotor UAV with four independently tilting rotors and an energy-regenerative architecture. Two rotors are envisaged as capable of switching between propulsion and harvesting operation under suitable flight conditions.</p><p>Rather than designing the aircraft, controller and energy-management logic separately, the project investigates how their requirements can inform one another from the start.</p><div class="story-highlight">The distinguishing ambition is to treat regeneration as a coordinated control resource, not merely as an external or passive energy consideration.</div></div><figure class="vehicle-card"><img src="${base}images/project-airframe-study.webp" alt="Illustrative technical sketch of a compact quad-tiltrotor airframe"/><figcaption>Illustrative morphology sketch; the final NEMORE geometry remains subject to co-design and validation.</figcaption></figure></div></section>
<section class="story-apps"><div class="container"><p class="story-kicker">Environmental missions</p><h2 class="research-overview" style="font-size:clamp(27px,3vw,42px);letter-spacing:-.04em;color:#24272B">From challenging conditions to useful aerial information.</h2><div class="story-app-grid"><article class="story-app"><img src="${base}images/application-wildfire-concept.webp" alt="Illustrative wildfire landscape"/><div class="story-app-copy"><h3>Wildfire assessment</h3><p>Monitoring evolving conditions and supporting situational awareness where wind, changing hazards and mission endurance matter.</p></div></article><article class="story-app"><img src="${base}images/application-mapping-concept.webp" alt="Illustrative environmental mapping landscape"/><div class="story-app-copy"><h3>Post-disaster and terrain mapping</h3><p>Large-area survey and observation missions in regions affected by flooding, severe weather or other environmental disruptions.</p></div></article></div></div></section>
<section class="story-next"><div class="container"><p class="story-kicker">Methodology and anticipated contribution</p><h2 style="font-size:clamp(27px,3vw,42px);letter-spacing:-.04em;color:#24272B;margin:10px 0">An integrated research path, tested step by step.</h2><div class="story-step-grid"><div class="story-step"><strong>Model and co-design</strong><p>Build a dynamic model in which aerodynamics, geometry, propulsion, control authority and energy requirements are considered together.</p></div><div class="story-step"><strong>Hybrid and energy-aware control</strong><p>Investigate mode transitions, dynamic control allocation, and conditional propulsion–regeneration coordination.</p></div><div class="story-step"><strong>Wind adaptation and validation</strong><p>Introduce wind-aware mission decisions and evaluate the integrated approach through simulation, HIL and planned prototype testing.</p></div></div><div class="story-bottom"><a class="button button-lime" href="${base}research/">Explore the research architecture <span aria-hidden="true">→</span></a><p class="story-disclaimer">The described innovations are project objectives. They should not be interpreted as completed experiments, demonstrated endurance improvements or proven flight capabilities.</p></div></div></section>`});
}
export function renderResearchLanding(base='/'){
 base=normalizeBase(base);const entries=getResearch();
 return subpageShell(base,{path:'research/',title:'Explore Research',desc:'The integrated NEMORE research architecture and its four scientific pillars.',section:'research',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}#home">← Back to homepage</a><p class="section-kicker">Explore Research</p><h1>One aircraft. One interconnected research framework.</h1><p class="sub-lede">Discover how model-informed co-design, hybrid flight control, energy-aware regeneration and wind-adaptive autonomy inform one another.</p></div></section>
<section class="container nr-page"><p class="nr-label">Framework overview</p>${researchMap(base)}<div class="nr-section-head"><p class="nr-label">Research pillars</p><h2>Choose a pillar to explore its role.</h2><p class="nr-lede">Each detail page preserves the same system diagram, highlights the relevant modules and introduces the scientific questions and illustrative mathematical formulation behind the pillar.</p></div><div class="nr-pillar-grid">${nrOrder.map(slug=>nrCard(entries.find(d=>d.slug===slug),base)).join('')}</div><div class="story-bottom" style="margin-top:45px"><a href="${base}project/" class="small-link">Why NEMORE? Explore the project vision <span aria-hidden="true">→</span></a></div></section>`});
}
export function renderResearch(slug,base='/'){
 base=normalizeBase(base);const entries=getResearch();const d=entries.find(i=>i.slug===slug);if(!d)throw new Error(`Unknown research pillar: ${slug}`);
 const t=d.technical||nrTechnicals[slug];const index=nrOrder.indexOf(slug);const next=entries.find(i=>i.slug===nrOrder[(index+1)%nrOrder.length]);const prev=entries.find(i=>i.slug===nrOrder[(index+nrOrder.length-1)%nrOrder.length]);
 return subpageShell(base,{path:`research/${encodeURIComponent(slug)}/`,title:d.title,desc:d.summary,section:'research',body:`
<section class="sub-hero"><div class="container"><a class="crumb" href="${base}research/">← Explore Research overview</a><p class="section-kicker">${escape(d.eyebrow)}</p><h1>${escape(d.title)}</h1><p class="sub-lede">${escape(d.summary)}</p></div></section>
<section class="container nr-page"><p class="nr-label">The highlighted modules and their connections</p>${researchMap(base,slug)}<div class="nr-technical"><div><p class="nr-progress">Research pillar 0${index+1} / 04 · scientific direction</p><h2>${escape(t.heading)}</h2><p>${escape(t.paragraph)}</p><div class="nr-science"><p class="rn-kicker">Illustrative mathematical formulation</p><div class="nr-formula" role="img" aria-label="${escape(t.formula)}"><img loading="lazy" src="${base}images/formulas/${slug}.svg" alt="${escape(t.formula)}" /></div><p>${escape(t.meaning)}</p></div><h3>How the pieces connect</h3><div class="nr-subflow">${t.stages.map(st=>`<div class="step">${escape(st)}</div>`).join('')}</div><h3>Research question</h3><p>${escape(d.question)}</p></div><aside class="nr-support"><h3>Areas of investigation</h3><ul>${d.focus.map(f=>`<li>${escape(f)}</li>`).join('')}</ul><p class="story-disclaimer" style="margin-top:20px">${escape(d.status)}</p></aside></div><div class="nr-section-head"><p class="nr-label">Explore another pillar</p><h2>Connections across the framework</h2></div><div class="nr-pillar-grid">${nrOrder.map(key=>nrCard(entries.find(e=>e.slug===key),base,slug)).join('')}</div><nav class="nr-next-nav" aria-label="Research pillar navigation"><a href="${base}research/${prev.slug}/">← Previous: ${escape(prev.title)}</a><a href="${base}research/">All research pillars</a><a href="${base}research/${next.slug}/">Next: ${escape(next.title)} →</a></nav></section>`});
}
