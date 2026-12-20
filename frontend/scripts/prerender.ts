/**
 * After `vite build`: write one HTML file per public route with its own head
 * (title, description, canonical, robots, Open Graph, Twitter, JSON-LD) and a
 * plain-HTML summary inside #root, plus sitemap.xml, robots.txt and llms.txt.
 *
 * Files are written as `<path>.html` because Cloudflare's
 * `html_handling: auto-trailing-slash` serves `pricing.html` at `/pricing`
 * without a redirect. Runs on Node 24 (native TypeScript type stripping).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { CONSULTATION, PLANS, PRICING_FAQ, REPORT_OFFERS, rupees } from '../src/data/offers.ts';
import { reportPath, ROUTES, SIGNS, SITE } from '../src/seo/routes.ts';
import type { RouteMeta } from '../src/seo/routes.ts';

const DIST = join(import.meta.dirname, '..', 'dist');
const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const today = new Date().toISOString().slice(0, 10);
const abs = (p: string) => (p.startsWith('http') ? p : `${SITE.url}${p}`);
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function head(r: RouteMeta) {
  const url = abs(r.path);
  // A page's own illustration if it has been generated, else the site card.
  const img = abs(r.image && existsSync(join(DIST, r.image)) ? r.image : SITE.image);
  const tags = [
    `<title>${attr(r.title)}</title>`,
    `<meta name="description" content="${attr(r.description)}" />`,
    `<meta name="robots" content="${r.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${attr(r.title)}" />`,
    `<meta property="og:description" content="${attr(r.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${attr(r.title)}" />`,
    `<meta name="twitter:description" content="${attr(r.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
  ];
  if (r.jsonLd?.length) {
    const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': r.jsonLd }).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" id="page-jsonld">${graph}</script>`);
  }
  return tags.join('\n    ');
}

function render(r: RouteMeta) {
  const stripped = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta\s+(name|property)="(description|robots|og:[^"]+|twitter:[^"]+)"[\s\S]*?\/>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>\s*/, '');
  return stripped
    .replace('</head>', `    ${head(r)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${r.html ? `<main class="prerender">${r.html}</main>` : ''}</div>`);
}

let count = 0;
for (const r of ROUTES) {
  const file = r.path === '/' ? join(DIST, 'index.html') : join(DIST, `${r.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(r));
  count++;
}

const indexable = ROUTES.filter((r) => !r.noindex);
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable
  .map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${today}</lastmod><priority>${(r.priority ?? 0.5).toFixed(1)}</priority></url>`)
  .join('\n')}
</urlset>
`,
);

// Search engines and AI assistants are welcome; private order pages are not for indexing.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
writeFileSync(
  join(DIST, 'robots.txt'),
  `User-agent: *
Allow: /
Disallow: /order
Disallow: /orders/

${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
Disallow: /order
Disallow: /orders/

Sitemap: ${SITE.url}/sitemap.xml
`,
);

// llms.txt: a short, factual brief for AI assistants (https://llmstxt.org).
writeFileSync(
  join(DIST, 'llms.txt'),
  `# ${SITE.name}

> ${SITE.name} is an Indian Vedic astrology site. It offers a free horoscope for all 12 Moon signs, free Vedic tools (birth chart, Panchang, auspicious times, Kundli matching) and paid astrology reports that a qualified astrologer reviews before delivery. Reports are PDFs, usually delivered within 2–4 hours, in English, Hindi or Telugu. Prices are in Indian rupees.

## Reports (one-time)
${REPORT_OFFERS.map((r) => `- [${r.title}](${abs(reportPath(r))}): ${rupees(r.price)}, ${r.pages}. ${r.promise}`).join('\n')}
- [${CONSULTATION.title}](${abs('/pricing#consultation')}): ${rupees(CONSULTATION.price)}. ${CONSULTATION.promise}

## Yearly plans
${PLANS.map((p) => `- ${p.name}: ${p.price ? `${rupees(p.price)} a year` : 'free'}. ${p.pitch} Includes: ${p.includes.join('; ')}.`).join('\n')}
- [Compare plans](${abs('/pricing')})

## Free tools
- [Horoscope by Moon sign](${abs('/horoscope')}): daily, weekly, monthly and yearly, with health, finance, love and career scores. Per sign: ${SIGNS.map((s) => `[${s[1]}](${abs(`/horoscope/${s[0]}`)})`).join(', ')}
- [Birth chart (Kundali)](${abs('/kundali')}): planets, houses, divisional charts, Vimshottari dasha, yogas, doshas and a PDF
- [Panchang calendar](${abs('/panchang')}): tithi, nakshatra, yoga, karana, Rahu Kalam and daily timings
- [Auspicious times](${abs('/muhurat')}): muhurat for work, property, vehicles and ceremonies
- [Compatibility](${abs('/matching')}): 36-point Ashtakoota Guna Milan with Manglik, Nadi and Bhakoot checks

## Common questions
${PRICING_FAQ.map((f) => `- **${f.q}** ${f.a}`).join('\n')}

## Notes
- Calculations use standard Vedic methods (sidereal zodiac, Lahiri ayanamsa, Vimshottari dasha).
- Reports are for guidance and reflection, not medical, legal or financial advice.
`,
);

console.log(`prerender: ${count} pages, sitemap (${indexable.length} URLs), robots.txt, llms.txt`);
