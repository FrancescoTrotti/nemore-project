# NEMORE V20 — SVG icons fixed

The V19 offline ZIP had external `<use href="./images/icons.svg#...">` references, which some browsers block on `file://` pages.

V20 includes an inline SVG sprite in *every* HTML page and uses local `href="#..."` references. The Astro renderer also embeds the same icons for production, so the fix does not depend on hosting. The offline exporter now only rewrites navigation links to literal `index.html`.

All existing content, photography, layouts, colors and interactions are otherwise unchanged from V19.

Extract the offline ZIP completely and open `index.html`.
