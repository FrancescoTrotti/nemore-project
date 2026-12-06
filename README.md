# NEMORE Website V14 — Footer institutional marks

This version preserves the approved V12 layout, images, research diagram, animations, typography and overall warm mineral aesthetic.

## Changes
- Primary nav (desktop/mobile/all pages): **Home · Project · Research · People & Institutions · Publications · Output**.
- Publications is an independent page containing only peer-reviewed **Journal Publications** and **Conference Papers** placeholders; no unpublished research is claimed.
- Output is a separate **Research Outputs & Dissemination** page: seminars, software, datasets/media, outreach and a route to News & Events.
- Homepage News & Events remains unchanged; the archive stays accessible through the homepage, Output and footer but is omitted from primary navigation.
- Standardized remaining bright-blue metadata text (especially institutional headings, host dates and links) to charcoal/slate. The soft pale-blue wave separators and existing imagery remain unchanged.
- CMS configuration now has separate Publications and Outputs data files.

## Preview locally (requires Node.js)

```bash
node scripts/export-preview.mjs
node scripts/export-offline.mjs
node scripts/export-singlefile.mjs
```

Open `preview/index.html` via a local server, `preview-offline/index.html` directly, or standalone interactive HTML in the parent directory.

## Astro (deployment)

```bash
npm install
npm run build
```

This production step requires Astro packages to be available (network access or preexisting node_modules). The standalone preview uses only built-in Node.js utilities.

## V14 change: institutional logo footer
Replaced the two plain-text institution labels at the bottom of the homepage and all interior pages with the original logos supplied for UCSC and the University of Bologna. The UCSC image is only trimmed of empty transparency; neither logo has been recolored or graphically modified. Both logos are responsive, with alternative text for accessibility. Original site layout and editorial content remain unchanged. Confirm mark-use permissions with each institution before public launch.

## V15: UCSC seminar news and project launch image
- The ECE 290 seminar story now reflects the official UCSC event listing (16 November 2026, 10:40–11:45 AM PST, E2-194; hosts Zhicong Yu and Ricardo Sanfelice). It describes stochastic MDP/MCTS planning, CBF-based safe RL, predictive collision avoidance and the concluding introduction of NEMORE, without implying the entire talk was about NEMORE.
- The seminar page includes a direct official UCSC event link, stored as an editable news field.
- The project-launch story now uses a new high-resolution conceptual rotorcraft image and includes an explicit illustration caption.
- News source, caption and optional event metadata can be edited in Pages CMS.
- Layout, navigation, global palette, research schema and other pages remain unchanged.

## V16 — Official seminar flyer
The ECE 290 seminar news uses the original flyer provided by the project team. A web-optimized copy lives in `public/images/news/ucsc-seminar-flyer.webp` and the exact original is preserved at `public/images/news/ucsc-seminar-flyer-original.png`. The news card focuses on the upper part of the flyer, while the article displays the whole poster (no cropping). No other site visuals or content were changed.
