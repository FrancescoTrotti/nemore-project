# NEMORE V17 — Offline navigation and responsive corrections

- The source code preserves the V16 design, Mineral Graphite colors, original imagery and 13 pages.
- `public/css/main.css` adds the V17 layout corrections for Applications, section breathing room and mobile.
- `scripts/export-preview.mjs` is now a true offline exporter. Run `npm run export:standalone` with Node.js; it creates `preview/` with 13 HTML pages, explicit file links and inlined icon symbols. No Astro dependency is required to produce this preview.
- The production Astro pages are still provided; `npm run build` requires dependencies to be installed and must be validated before deployment.

The ZIP `NEMORE_Website_V17_Offline_Funzionante.zip` is the user-facing version for double-click navigation. Do not open individual pages from inside the ZIP without extracting all files.
